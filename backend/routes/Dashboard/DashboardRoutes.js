const express = require("express");
const router = express.Router();

const checkTokenExpiration  = require("../../middlewares/verifyToken");
const apiKeyMiddleware       = require("../../middlewares/checkKey");
const { checkOrPermissions } = require("../../middlewares/permissions");

const { getDashboard } = require("../../controllers/Dashboard/DashboardController");

// GET /nfd_api/dashboard_api
router.get(
  "/",
  apiKeyMiddleware("GET_GDASHBOARD_API"),
  checkTokenExpiration,
  checkOrPermissions(["dashboard_view", "dashboard_admin"]),
  getDashboard
);

module.exports = router;
