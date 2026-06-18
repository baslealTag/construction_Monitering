const mongoose = require("mongoose");
const path = require("path");
const { StatusCodes } = require("http-status-codes");

const ConstructionModel = require("../../models/Construction/ConstructionModel");
const ConstructionLevelModel = require("../../models/ConstructionLevel/ConstructionLeveModel");
const { validateAndSaveFile } = require("../../utils/fileValidator");
const {
  not_authorized,
  server_error,
} = require("../../utils/Translations/responseLang");

// ─────────────────────────────────────────────────────────────
// Helper: generate a unique contractor number  e.g. CONT-20240612-0001
// ─────────────────────────────────────────────────────────────
async function generateContractorNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, ""); // e.g. "20240612"

  // Count today's contractors to build a sequence
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const count = await ConstructionModel.countDocuments({
    createdAt: { $gte: startOfDay },
  });

  const sequence = String(count + 1).padStart(4, "0");
  return `CONT-${datePart}-${sequence}`;
}

// ─────────────────────────────────────────────────────────────
// Allowed MIME types
// ─────────────────────────────────────────────────────────────
const PDF_TYPES = ["application/pdf", "application/PDF"];
const IMG_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_PDF_MB = 10;
const MAX_IMG_MB = 5;

// ─────────────────────────────────────────────────────────────
// Helper: save a single optional file, return saved filename or null
// ─────────────────────────────────────────────────────────────
async function saveOptionalFile(fileObj, folder, allowedMimeTypes, maxSizeMB) {
  if (!fileObj) return null;
  const file = Array.isArray(fileObj) ? fileObj[0] : fileObj;
  if (!file || !file.filepath) return null;

  return await validateAndSaveFile(file, {
    folder,
    allowedMimeTypes,
    maxSizeMB,
  });
}

// ─────────────────────────────────────────────────────────────
// POST /contractors/create
// ─────────────────────────────────────────────────────────────
const CreateConstruction = async (req, res) => {
  try {
    const requesterId = req?.user?.id;

    if (!requesterId || !mongoose.isValidObjectId(requesterId)) {
      return res.status(StatusCodes.UNAUTHORIZED).json(not_authorized);
    }

    const fields = req?.formFields;
    const files = req?.formFiles;

    // ── Text fields ──────────────────────────────────────────
    const companyName      = fields?.companyName?.[0]?.trim();
    const email            = fields?.email?.[0]?.trim()?.toLowerCase();
    const ownerName        = fields?.ownerName?.[0]?.trim();
    const phoneNumber      = fields?.phoneNumber?.[0]?.trim();
    const level            = fields?.level?.[0]?.trim();
    const competenceIssuer = fields?.competenceIssuer?.[0]?.trim();
    const yearsOfExperience= fields?.yearsOfExperience?.[0];
    const isRepresentative = fields?.isRepresentative?.[0] === "true";
    const status           = fields?.status?.[0] || "Pending";

    // ── Required field validation ────────────────────────────
    if (!companyName) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        Message_en: "Company name is required.",
        Message_am: "የኩባንያ ስም ያስፈልጋል።",
      });
    }
    if (!email) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        Message_en: "Email is required.",
        Message_am: "ኢሜይል ያስፈልጋል።",
      });
    }
    if (!ownerName) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        Message_en: "Owner or general manager name is required.",
        Message_am: "የባለቤቱ ወይም ዋና ሥራ አስኪያጁ ስም ያስፈልጋል።",
      });
    }
    if (!phoneNumber) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        Message_en: "Phone number is required.",
        Message_am: "ስልክ ቁጥር ያስፈልጋል።",
      });
    }
    if (!level) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        Message_en: "Contractor level is required.",
        Message_am: "የኮንትራክተሩ ደረጃ ያስፈልጋል።",
      });
    }
    if (!competenceIssuer) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        Message_en: "Competence issuer is required.",
        Message_am: "የብቃት ሰጪ አካል ያስፈልጋል።",
      });
    }
    if (!yearsOfExperience) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        Message_en: "Years of experience is required.",
        Message_am: "የልምድ ዓመታት ያስፈልጋሉ።",
      });
    }

    // ── Validate level reference ─────────────────────────────

    if (!mongoose.isValidObjectId(level)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        Message_en: "Invalid contractor level ID.",
        Message_am: "ልክ ያልሆነ የኮንትራክተር ደረጃ መታወቂያ።",
      });
    }

    const levelExists = await ConstructionLevelModel.findById(level).lean();
    if (!levelExists) {
      return res.status(StatusCodes.NOT_FOUND).json({
        Message_en: "Contractor level not found.",
        Message_am: "የኮንትራክተር ደረጃ አልተገኘም።",
      });
    }

    // ── Duplicate email check ────────────────────────────────
    const emailExists = await ConstructionModel.findOne({ email }).lean();
    if (emailExists) {
      return res.status(StatusCodes.CONFLICT).json({
        Message_en: "A contractor with this email already exists.",
        Message_am: "በዚህ ኢሜይል የተመዘገበ ኮንትራክተር አስቀድሞ አለ።",
      });
    }

    // ── Save files ───────────────────────────────────────────
    let vatCertificate,
      tinCertificate,
      businessLicense,
      competenceCertificate,
      pppdaCertificate,
      revenueClearance,
      nationalId,
      associationLetter,
      notAdvanceLetter,
      changeOfAssociation,
      photo;

    try {
      vatCertificate = await saveOptionalFile(
        files?.vatCertificate,
        "contractors/docs",
        PDF_TYPES,
        MAX_PDF_MB,
      );
      tinCertificate = await saveOptionalFile(
        files?.tinCertificate,
        "contractors/docs",
        PDF_TYPES,
        MAX_PDF_MB,
      );
      businessLicense = await saveOptionalFile(
        files?.businessLicense,
        "contractors/docs",
        PDF_TYPES,
        MAX_PDF_MB,
      );
      competenceCertificate = await saveOptionalFile(
        files?.competenceCertificate,
        "contractors/docs",
        PDF_TYPES,
        MAX_PDF_MB,
      );
      pppdaCertificate = await saveOptionalFile(
        files?.pppdaCertificate,
        "contractors/docs",
        PDF_TYPES,
        MAX_PDF_MB,
      );
      revenueClearance = await saveOptionalFile(
        files?.revenueClearance,
        "contractors/docs",
        PDF_TYPES,
        MAX_PDF_MB,
      );
      nationalId = await saveOptionalFile(
        files?.nationalId,
        "contractors/docs",
        PDF_TYPES,
        MAX_PDF_MB,
      );
      associationLetter = await saveOptionalFile(
        files?.associationLetter,
        "contractors/docs",
        PDF_TYPES,
        MAX_PDF_MB,
      );
      notAdvanceLetter = await saveOptionalFile(
        files?.notAdvanceLetter,
        "contractors/docs",
        PDF_TYPES,
        MAX_PDF_MB,
      );
      changeOfAssociation = await saveOptionalFile(
        files?.changeOfAssociation,
        "contractors/docs",
        PDF_TYPES,
        MAX_PDF_MB,
      );
      photo = await saveOptionalFile(
        files?.photo,
        "contractors/photos",
        IMG_TYPES,
        MAX_IMG_MB,
      );
    } catch (fileErr) {
      return res.status(StatusCodes.BAD_REQUEST).json(
        fileErr?.payload || {
          Message_en: "File upload failed.",
          Message_am: "ፋይሉን መቀበል አልተቻለም።",
        },
      );
    }

    // ── Generate unique contractor number ────────────────────
    const contractorNumber = await generateContractorNumber();

    // ── Create document ──────────────────────────────────────
    const newContractor = await ConstructionModel.create({
      contractorNumber,
      companyName,
      email,
      ownerName,
      phoneNumber,
      level,
      status,
      competenceIssuer,
      yearsOfExperience: Number(yearsOfExperience),
      isRepresentative,
      photo,
      documents: {
        vatCertificate,
        tinCertificate,
        businessLicense,
        competenceCertificate,
        pppdaCertificate,
        revenueClearance,
        nationalId,
        associationLetter,
        notAdvanceLetter,
        changeOfAssociation,
      },
      reviewedBy: null,
    });

    return res.status(StatusCodes.CREATED).json({
      success: true,
      Message_en: "Contractor registered successfully.",
      Message_am: "ኮንትራክተሩ በተሳካ ሁኔታ ተመዝግቧል።",
      data: newContractor,
    });
  } catch (error) {
    console.error("Error in CreateConstruction:", error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(server_error);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /contractors  – paginated list
// ─────────────────────────────────────────────────────────────
const GetAllContractors = async (req, res) => {
  try {
    const requesterId = req?.user?.id;
    if (!requesterId || !mongoose.isValidObjectId(requesterId)) {
      return res.status(StatusCodes.UNAUTHORIZED).json(not_authorized);
    }

    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const skip = (page - 1) * limit;

    // Optional filters
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.level && mongoose.isValidObjectId(req.query.level)) {
      filter.level = req.query.level;
    }
    if (req.query.search) {
      const regex = new RegExp(req.query.search, "i");
      filter.$or = [
        { companyName: regex },
        { email: regex },
        { contractorNumber: regex },
      ];
    }

    const [contractors, total] = await Promise.all([
      ConstructionModel.find(filter)
        .populate("level", "name level description")
        .select("-__v")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      ConstructionModel.countDocuments(filter),
    ]);

    return res.status(StatusCodes.OK).json({
      success: true,
      Message_en: "Contractors fetched successfully.",
      Message_am: "ኮንትራክተሮቹ በተሳካ ሁኔታ ተገኝተዋል።",
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      data: contractors,
    });
  } catch (error) {
    console.error("Error in GetAllContractors:", error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(server_error);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /contractors/:id
// ─────────────────────────────────────────────────────────────
const GetSingleContractor = async (req, res) => {
  try {
    const requesterId = req?.user?.id;
    if (!requesterId || !mongoose.isValidObjectId(requesterId)) {
      return res.status(StatusCodes.UNAUTHORIZED).json(not_authorized);
    }

    const { id } = req.params;
    if (!id || !mongoose.isValidObjectId(id)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        Message_en: "Invalid contractor ID.",
        Message_am: "ልክ ያልሆነ የኮንትራክተር መታወቂያ።",
      });
    }

    const contractor = await ConstructionModel.findById(id)
      .populate(
        "level",
        "name level description maxProjectValue minExperienceYears",
      )
      .select("-__v")
      .lean();

    if (!contractor) {
      return res.status(StatusCodes.NOT_FOUND).json({
        Message_en: "Contractor not found.",
        Message_am: "ኮንትራክተሩ አልተገኘም።",
      });
    }

    return res.status(StatusCodes.OK).json({
      success: true,
      Message_en: "Contractor fetched successfully.",
      Message_am: "ኮንትራክተሩ በተሳካ ሁኔታ ተገኝቷል።",
      data: contractor,
    });
  } catch (error) {
    console.error("Error in GetSingleContractor:", error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(server_error);
  }
};

// ─────────────────────────────────────────────────────────────
// PUT /contractors/:id  – update text fields + optional file replacement
// ─────────────────────────────────────────────────────────────
const UpdateContractor = async (req, res) => {
  try {
    const requesterId = req?.user?.id;
    if (!requesterId || !mongoose.isValidObjectId(requesterId)) {
      return res.status(StatusCodes.UNAUTHORIZED).json(not_authorized);
    }

    const { id } = req.params;
    if (!id || !mongoose.isValidObjectId(id)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        Message_en: "Invalid contractor ID.",
        Message_am: "ልክ ያልሆነ የኮንትራክተር መታወቂያ።",
      });
    }

    const existing = await ConstructionModel.findById(id);
    if (!existing) {
      return res.status(StatusCodes.NOT_FOUND).json({
        Message_en: "Contractor not found.",
        Message_am: "ኮንትራክተሩ አልተገኘም።",
      });
    }

    const fields = req?.formFields;
    const files = req?.formFiles;

    const updatedFields = {};

    // ── Text field updates ───────────────────────────────────
    if (fields?.companyName?.[0])
      updatedFields.companyName = fields.companyName[0].trim();
    if (fields?.email?.[0]) {
      const newEmail = fields.email[0].trim().toLowerCase();
      if (newEmail !== existing.email) {
        const dup = await ConstructionModel.findOne({
          email: newEmail,
          _id: { $ne: id },
        }).lean();
        if (dup) {
          return res.status(StatusCodes.CONFLICT).json({
            Message_en: "Email already in use by another contractor.",
            Message_am: "ኢሜይሉ በሌላ ኮንትራክተር ጥቅም ላይ ውሏል።",
          });
        }
        updatedFields.email = newEmail;
      }
    }
    if (fields?.ownerName?.[0])
      updatedFields.ownerName = fields.ownerName[0].trim();
    if (fields?.phoneNumber?.[0])
      updatedFields.phoneNumber = fields.phoneNumber[0].trim();
    if (fields?.competenceIssuer?.[0])
      updatedFields.competenceIssuer = fields.competenceIssuer[0].trim();
    if (fields?.yearsOfExperience?.[0])
      updatedFields.yearsOfExperience = Number(fields.yearsOfExperience[0]);
    if (fields?.isRepresentative?.[0] !== undefined) {
      updatedFields.isRepresentative = fields.isRepresentative[0] === "true";
    }

    // ── Level update ─────────────────────────────────────────
    if (fields?.level?.[0]) {
      const newLevel = fields.level[0].trim();
      if (!mongoose.isValidObjectId(newLevel)) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          Message_en: "Invalid contractor level ID.",
          Message_am: "ልክ ያልሆነ የኮንትራክተር ደረጃ መታወቂያ።",
        });
      }
      const lvl = await ConstructionLevelModel.findById(newLevel).lean();
      if (!lvl) {
        return res.status(StatusCodes.NOT_FOUND).json({
          Message_en: "Contractor level not found.",
          Message_am: "የኮንትራክተር ደረጃ አልተገኘም።",
        });
      }
      updatedFields.level = newLevel;
    }

    // ── File updates (only replace if a new file is provided) ─
    const documentUpdates = {};
    try {
      const tryDoc = async (key, folder, types, maxMB) => {
        const saved = await saveOptionalFile(
          files?.[key],
          folder,
          types,
          maxMB,
        );
        if (saved) documentUpdates[`documents.${key}`] = saved;
      };

      await tryDoc("vatCertificate", "contractors/docs", PDF_TYPES, MAX_PDF_MB);
      await tryDoc("tinCertificate", "contractors/docs", PDF_TYPES, MAX_PDF_MB);
      await tryDoc(
        "businessLicense",
        "contractors/docs",
        PDF_TYPES,
        MAX_PDF_MB,
      );
      await tryDoc(
        "competenceCertificate",
        "contractors/docs",
        PDF_TYPES,
        MAX_PDF_MB,
      );
      await tryDoc(
        "pppdaCertificate",
        "contractors/docs",
        PDF_TYPES,
        MAX_PDF_MB,
      );
      await tryDoc(
        "revenueClearance",
        "contractors/docs",
        PDF_TYPES,
        MAX_PDF_MB,
      );
      await tryDoc("nationalId", "contractors/docs", PDF_TYPES, MAX_PDF_MB);
      await tryDoc(
        "associationLetter",
        "contractors/docs",
        PDF_TYPES,
        MAX_PDF_MB,
      );
      await tryDoc(
        "notAdvanceLetter",
        "contractors/docs",
        PDF_TYPES,
        MAX_PDF_MB,
      );
      await tryDoc(
        "changeOfAssociation",
        "contractors/docs",
        PDF_TYPES,
        MAX_PDF_MB,
      );

      const savedPhoto = await saveOptionalFile(
        files?.photo,
        "contractors/photos",
        IMG_TYPES,
        MAX_IMG_MB,
      );
      if (savedPhoto) updatedFields.photo = savedPhoto;
    } catch (fileErr) {
      return res.status(StatusCodes.BAD_REQUEST).json(
        fileErr?.payload || {
          Message_en: "File upload failed.",
          Message_am: "ፋይሉን መቀበል አልተቻለም።",
        },
      );
    }

    // Merge document dot-notation updates
    Object.assign(updatedFields, documentUpdates);

    if (Object.keys(updatedFields).length === 0) {
      return res.status(StatusCodes.OK).json({
        success: true,
        Message_en: "No changes were provided.",
        Message_am: "ምንም ለውጥ አልቀረበም።",
        data: existing,
      });
    }

    const updated = await ConstructionModel.findByIdAndUpdate(
      id,
      { $set: updatedFields },
      { new: true, runValidators: true },
    ).populate("level", "name level description");

    return res.status(StatusCodes.OK).json({
      success: true,
      Message_en: "Contractor updated successfully.",
      Message_am: "ኮንትራክተሩ በተሳካ ሁኔታ ተሻሽሏል።",
      data: updated,
    });
  } catch (error) {
    console.error("Error in UpdateContractor:", error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(server_error);
  }
};

// ─────────────────────────────────────────────────────────────
// PATCH /contractors/:id/status  – approve / reject
// ─────────────────────────────────────────────────────────────
const UpdateContractorStatus = async (req, res) => {
  try {
    const requesterId = req?.user?.id;
    if (!requesterId || !mongoose.isValidObjectId(requesterId)) {
      return res.status(StatusCodes.UNAUTHORIZED).json(not_authorized);
    }

    const { id } = req.params;
    if (!id || !mongoose.isValidObjectId(id)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        Message_en: "Invalid contractor ID.",
        Message_am: "ልክ ያልሆነ የኮንትራክተር መታወቂያ።",
      });
    }

    const { status } = req.body;
    const allowedStatuses = ["Pending", "Approved", "Rejected"];
    if (!status || !allowedStatuses.includes(status)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        Message_en: `Status must be one of: ${allowedStatuses.join(", ")}.`,
        Message_am: `ሁኔታው ከነዚህ አንዱ መሆን አለበት: ${allowedStatuses.join(", ")}.`,
      });
    }

    const contractor = await ConstructionModel.findById(id);
    if (!contractor) {
      return res.status(StatusCodes.NOT_FOUND).json({
        Message_en: "Contractor not found.",
        Message_am: "ኮንትራክተሩ አልተገኘም።",
      });
    }

    contractor.status = status;
    contractor.reviewedBy = requesterId;
    await contractor.save();

    return res.status(StatusCodes.OK).json({
      success: true,
      Message_en: `Contractor status updated to "${status}".`,
      Message_am: `የኮንትራክተሩ ሁኔታ ወደ "${status}" ተቀይሯል።`,
      data: {
        _id: contractor._id,
        contractorNumber: contractor.contractorNumber,
        status: contractor.status,
        reviewedBy: contractor.reviewedBy,
      },
    });
  } catch (error) {
    console.error("Error in UpdateContractorStatus:", error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(server_error);
  }
};

// ─────────────────────────────────────────────────────────────
// DELETE /contractors/:id
// ─────────────────────────────────────────────────────────────
const DeleteContractor = async (req, res) => {
  try {
    const requesterId = req?.user?.id;
    if (!requesterId || !mongoose.isValidObjectId(requesterId)) {
      return res.status(StatusCodes.UNAUTHORIZED).json(not_authorized);
    }

    const { id } = req.params;
    if (!id || !mongoose.isValidObjectId(id)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        Message_en: "Invalid contractor ID.",
        Message_am: "ልክ ያልሆነ የኮንትራክተር መታወቂያ።",
      });
    }

    const contractor = await ConstructionModel.findById(id).lean();
    if (!contractor) {
      return res.status(StatusCodes.NOT_FOUND).json({
        Message_en: "Contractor not found.",
        Message_am: "ኮንትራክተሩ አልተገኘም።",
      });
    }

    await ConstructionModel.deleteOne({ _id: id });

    return res.status(StatusCodes.OK).json({
      success: true,
      Message_en: "Contractor deleted successfully.",
      Message_am: "ኮንትራክተሩ በተሳካ ሁኔታ ተሰርዟል።",
      data: {
        _id: contractor._id,
        contractorNumber: contractor.contractorNumber,
        companyName: contractor.companyName,
      },
    });
  } catch (error) {
    console.error("Error in DeleteContractor:", error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(server_error);
  }
};

module.exports = {
  CreateConstruction,
  GetAllContractors,
  GetSingleContractor,
  UpdateContractor,
  UpdateContractorStatus,
  DeleteContractor,
};
