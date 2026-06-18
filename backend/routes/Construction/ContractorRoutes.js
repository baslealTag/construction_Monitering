const express = require("express");
const router = express.Router();

const checkTokenExpiration = require("../../middlewares/verifyToken");
const auditLogMiddleware   = require("../../middlewares/userLogMiddleware");
const apiKeyMiddleware     = require("../../middlewares/checkKey");
const {
  checkFullPermission,
  checkOrPermissions,
} = require("../../middlewares/permissions");

const {
  CreateConstruction,
  GetAllContractors,
  GetSingleContractor,
  UpdateContractor,
  UpdateContractorStatus,
  DeleteContractor,
} = require("../../controllers/Construction/ConstructionController");

// ─────────────────────────────────────────────────────────────────────────────
// POST /nfd_api/contractor_api/create
// Register a new contractor  (multipart/form-data)
// ─────────────────────────────────────────────────────────────────────────────
router.post(
  "/create",
  apiKeyMiddleware("GET_CRCONT_API"),
  checkTokenExpiration,
  auditLogMiddleware,
  checkFullPermission(["contractor_create"]),
  CreateConstruction
);

// ─────────────────────────────────────────────────────────────────────────────
// GET /nfd_api/contractor_api/all
// Fetch all contractors (supports ?page=&limit=&status=&level=&search=)
// ─────────────────────────────────────────────────────────────────────────────
router.get(
  "/all",
  apiKeyMiddleware("GET_GALLCONT_API"),
  checkTokenExpiration,
  checkOrPermissions(["contractor_view", "contractor_admin"]),
  GetAllContractors
);

// ─────────────────────────────────────────────────────────────────────────────
// GET /nfd_api/contractor_api/:id
// Fetch a single contractor by Mongo ID
// ─────────────────────────────────────────────────────────────────────────────
router.get(
  "/:id",
  apiKeyMiddleware("GET_GSINGLECONT_API"),
  checkTokenExpiration,
  checkOrPermissions(["contractor_view", "contractor_admin"]),
  GetSingleContractor
);

// ─────────────────────────────────────────────────────────────────────────────
// PUT /nfd_api/contractor_api/:id
// Update contractor text fields and/or re-upload any document  (multipart/form-data)
// ─────────────────────────────────────────────────────────────────────────────
router.put(
  "/:id",
  apiKeyMiddleware("GET_UPDCONT_API"),
  checkTokenExpiration,
  auditLogMiddleware,
  checkFullPermission(["contractor_update"]),
  UpdateContractor
);

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /nfd_api/contractor_api/:id/status
// Approve or reject a contractor  (JSON body: { "status": "Approved" | "Rejected" | "Pending" })
// ─────────────────────────────────────────────────────────────────────────────
router.patch(
  "/:id/status",
  apiKeyMiddleware("GET_STATUSCONT_API"),
  checkTokenExpiration,
  auditLogMiddleware,
  checkFullPermission(["contractor_approve"]),
  UpdateContractorStatus
);

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /nfd_api/contractor_api/:id
// Delete a contractor record
// ─────────────────────────────────────────────────────────────────────────────
router.delete(
  "/:id",
  apiKeyMiddleware("GET_DLTCONT_API"),
  checkTokenExpiration,
  auditLogMiddleware,
  checkFullPermission(["contractor_delete"]),
  DeleteContractor
);

module.exports = router;
