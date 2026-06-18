const express = require("express");
const router = express.Router();

const checkTokenExpiration  = require("../../middlewares/verifyToken");
const auditLogMiddleware    = require("../../middlewares/userLogMiddleware");
const apiKeyMiddleware       = require("../../middlewares/checkKey");
const { checkFullPermission, checkOrPermissions } = require("../../middlewares/permissions");

const {
  CreateContractorLevel,
  UpdateContractorLevel,
  deleteContractorLevel,
  getAllContractorLevel,
  getSingleContractorLevel,
} = require("../../controllers/ConstructionLevel/ConstructionLevel");

// POST /nfd_api/contractor_level_api/create
router.post(
  "/create",
  apiKeyMiddleware("GET_CRCONT_LEVEL_API"),
  checkTokenExpiration,
  auditLogMiddleware,
  checkFullPermission(["contractor_level_create"]),
  CreateContractorLevel
);

// PUT /nfd_api/contractor_level_api/update/:id
router.put(
  "/update/:id",
  apiKeyMiddleware("GET_UPDCONT_LEVEL_API"),
  checkTokenExpiration,
  auditLogMiddleware,
  checkFullPermission(["contractor_level_update"]),
  UpdateContractorLevel
);

// DELETE /nfd_api/contractor_level_api/delete/:id
router.delete(
  "/delete/:id",
  apiKeyMiddleware("GET_DLTCONT_LEVEL_API"),
  checkTokenExpiration,
  auditLogMiddleware,
  checkFullPermission(["contractor_level_delete"]),
  deleteContractorLevel
);

// GET /nfd_api/contractor_level_api/all
router.get(
  "/all",
  apiKeyMiddleware("GET_GALLCONT_LEVEL_API"),
  checkTokenExpiration,
  checkOrPermissions(["contractor_level_view", "contractor_level_admin"]),
  getAllContractorLevel
);

// GET /nfd_api/contractor_level_api/:id
router.get(
  "/:id",
  apiKeyMiddleware("GET_GSINGLECONT_LEVEL_API"),
  checkTokenExpiration,
  checkOrPermissions(["contractor_level_view", "contractor_level_admin"]),
  getSingleContractorLevel
);

module.exports = router;
