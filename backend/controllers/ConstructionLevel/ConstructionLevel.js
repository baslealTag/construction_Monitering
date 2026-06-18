const mongoose = require("mongoose");

const { StatusCodes } = require("http-status-codes");
const ConstructionLevelModel = require("../../models/ConstructionLevel/ConstructionLeveModel");

const CreateContractorLevel = async (req, res) => {
  try {
    const requesterId = req.user?.id;
    if (!requesterId || !mongoose.isValidObjectId(requesterId)) {
      return res.status(StatusCodes.UNAUTHORIZED).json("Unauthorized user");
    }

    const name = req?.body?.name;
    const description = req?.body?.description;
    const level = req?.body?.level;
    const maxProjectvalue = req?.body?.maxProjectvalue;
    const minExperianceYears = req?.body?.minExperianceYears;

    if (!name || !level) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json("name and level are required");
    }

    const existingName = await ConstructionLevelModel.findOne({ name });

    if (existingName) {
      return res.status(StatusCodes.CONFLICT).json("name already exist");
    }

    const existingLevel = await ConstructionLevelModel.findOne({ level });

    if (existingLevel) {
      return res.status(StatusCodes.CONFLICT).json("level already exist ");
    }

    const newLevel = await ConstructionLevelModel.create({
      name,
      description,
      level,
      maxProjectvalue,
      minExperianceYears,
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: "COnstruction level created Successfully",
      data: newLevel,
    });
  } catch (error) {
    console.log("Error in creating construction level", error);
    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json("internal server error");
  }
};

const UpdateContractorLevel = async (req, res) => {
  try {
    const requesterId = req.user?.id;
    if (!requesterId || !mongoose.isValidObjectId(requesterId)) {
      return res.status(StatusCodes.UNAUTHORIZED).json("Unauthorized user");
    }

    const id = req?.params?.id;
    if (!id || !mongoose.isValidObjectId(id)) {
      return res.status(StatusCodes.BAD_REQUEST).json("Invalid Id request");
    }

    const name = req?.body?.name;
    const description = req?.body?.description;
    const level = req?.body?.level;
    const maxProjectValue = req?.body?.maxProjectValue;
    const minExperienceYears = req?.body?.minExperienceYears;

    // Check if level exists
    const existingLevel = await ConstructionLevelModel.findOne({ _id: id });

    if (!existingLevel) {
      return res
        .status(StatusCodes.NOT_FOUND)
        .json("Contractor level not found");
    }

    const updatedFields = {};

    // Handle Name (with lowercase + duplicate check)
    if (name) {
      const formattedName = name.trim().toLowerCase();

      if (formattedName !== existingLevel.name) {
        const duplicateName = await ConstructionLevelModel.findOne({
          name: formattedName,
          _id: { $ne: id },
        });

        if (duplicateName) {
          return res.status(StatusCodes.CONFLICT).json("Name already exists");
        }

        updatedFields.name = formattedName;
      }
    }

    // Handle Level Number (duplicate check)
    if (level !== undefined) {
      if (level !== existingLevel.level) {
        const duplicateLevel = await ContractorLevel.findOne({
          level,
          _id: { $ne: id },
        });

        if (duplicateLevel) {
          return res
            .status(StatusCodes.CONFLICT)
            .json("Level number already exists");
        }

        updatedFields.level = level;
      }
    }

    // Handle Description
    if (description !== undefined) {
      updatedFields.description = description.trim();
    }

    // Handle Max Project Value
    if (maxProjectValue !== undefined) {
      updatedFields.maxProjectValue = maxProjectValue;
    }

    // Handle Min Experience Years
    if (minExperienceYears !== undefined) {
      updatedFields.minExperienceYears = minExperienceYears;
    }

    // If no fields to update
    if (Object.keys(updatedFields).length === 0) {
      return res.status(StatusCodes.OK).json({
        success: true,
        message: "No changes provided",
        data: existingLevel,
      });
    }

    // Perform Update
    const updatedLevel = await ContractorLevel.findOneAndUpdate(
      { _id: id },
      updatedFields,
      { new: true, runValidators: true },
    );

    if (!updatedLevel) {
      return res
        .status(StatusCodes.NOT_FOUND)
        .json("Contractor level not found");
    }

    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Contractor level updated successfully",
      data: updatedLevel,
    });
  } catch (error) {
    console.log("Error in updating Contractor Level:", error);
    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json("Internal Server Error");
  }
};

const deleteContractorLevel = async (req, res) => {
  try {
    const requesterId = req?.user?.id;
    if (!requesterId || !mongoose.isValidObjectId(requesterId)) {
      return res.status(StatusCodes.UNAUTHORIZED).json("Unauthorized user");
    }

    const id = req?.params?.id;
    if (!id || !mongoose.isValidObjectId(id)) {
      return res.status(StatusCodes.BAD_REQUEST).json("Invalid Id request");
    }

    // Check if the level exists
    const findLevel = await ContractorLevel.findOne({ _id: id });

    if (!findLevel) {
      return res
        .status(StatusCodes.NOT_FOUND)
        .json("Contractor level not found");
    }

    // Delete the level
    await ContractorLevel.deleteOne({ _id: id });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Contractor level deleted successfully",
      data: {
        id: id,
        name: findLevel.name, // Optional: return deleted item info
      },
    });
  } catch (error) {
    console.log("Error in deleting Contractor Level:", error);
    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json("Internal Server Error");
  }
};
const getAllContractorLevel = async (req, res) => {
  try {
    const requesterId = req?.user?.id;
    if (!requesterId || !mongoose.isValidObjectId(requesterId)) {
      return res.status(StatusCodes.UNAUTHORIZED).json("Unauthorized user");
    }

    const allLevels = await ConstructionLevelModel.find()
      .select("-__v") // Corrected: should be "__v" not "-_v"
      .sort({ level: 1 }) // Sort by level number (ascending)
      .lean(); // Better performance for read-only

    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Contractor levels fetched successfully",
      total: allLevels.length,
      data: allLevels,
    });
  } catch (error) {
    console.log("Error in fetching all contractor levels:", error);
    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json("Internal Server Error");
  }
};

const getSingleContractorLevel = async (req, res) => {
  try {
    const requesterId = req?.user?.id;
    if (!requesterId || !mongoose.isValidObjectId(requesterId)) {
      return res.status(StatusCodes.UNAUTHORIZED).json("Unauthorized user");
    }

    const id = req?.params?.id;
    if (!id || !mongoose.isValidObjectId(id)) {
      return res.status(StatusCodes.BAD_REQUEST).json("Invalid Id request");
    }

    const level = await ConstructionLevelModel.findById(id)
      .select("-__v")
      .lean();

    if (!level) {
      return res.status(StatusCodes.NOT_FOUND).json("Level not found");
    }

    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Single contractor level fetched successfully",
      data: level,
    });
  } catch (error) {
    console.log("Error in getting single contractor level", error);
    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json("Internal Server Error");
  }
};

module.exports = {
  CreateContractorLevel,
  UpdateContractorLevel,
  deleteContractorLevel,
  getAllContractorLevel,
  getSingleContractorLevel,
};
