const mongoose = require("mongoose");
const { StatusCodes } = require("http-status-codes");

const ConstructionModel = require("../../models/Construction/ConstructionModel");
const ConstructionLevelModel = require("../../models/ConstructionLevel/ConstructionLeveModel");
const UserModel = require("../../models/User/UserModel");
const GroupModel = require("../../models/Group/GroupModel");

const { server_error, not_authorized } = require("../../utils/responseLang");

const getDashboard = async (req, res) => {
  try {
    const requesterId = req?.user?.id;
    if (!requesterId || !mongoose.isValidObjectId(requesterId)) {
      return res.status(StatusCodes.UNAUTHORIZED).json(not_authorized);
    }

    // ── Week boundaries (Mon–Sun, Africa/Addis Ababa) ────────────────────────
    const now = new Date();
    const day = now.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;

    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() + diffToMonday);
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);

    // ── Month boundary ───────────────────────────────────────────────────────
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // ── Parallel queries ─────────────────────────────────────────────────────
    const [
      // Contractor totals
      totalContractors,
      totalPending,
      totalApproved,
      totalRejected,

      // Contractors registered this month
      contractorsThisMonth,

      // Weekly contractor registrations (by ISO day of week, Mon=1 … Sun=7)
      weeklyContractorAgg,

      // Contractor levels
      totalLevels,

      // Users
      totalUsers,

      // Groups
      totalGroups,
    ] = await Promise.all([
      ConstructionModel.countDocuments({}),
      ConstructionModel.countDocuments({ status: "Pending" }),
      ConstructionModel.countDocuments({ status: "Approved" }),
      ConstructionModel.countDocuments({ status: "Rejected" }),

      ConstructionModel.countDocuments({ createdAt: { $gte: startOfMonth } }),

      ConstructionModel.aggregate([
        { $match: { createdAt: { $gte: startOfWeek, $lt: endOfWeek } } },
        {
          $addFields: {
            _parts: {
              $dateToParts: {
                date: "$createdAt",
                timezone: "Africa/Addis_Ababa",
                iso8601: true,
              },
            },
          },
        },
        { $group: { _id: "$_parts.isoDayOfWeek", total: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),

      ConstructionLevelModel.countDocuments({}),

      UserModel.countDocuments({}),

      GroupModel.countDocuments({}),
    ]);

    // ── Percentages ──────────────────────────────────────────────────────────
    const pct = (n) =>
      totalContractors ? ((n / totalContractors) * 100).toFixed(2) : "0.00";

    // ── Weekly distribution (Mon–Sun) ────────────────────────────────────────
    const weekDays = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ];

    const weekMap = new Map();
    for (const row of weeklyContractorAgg || []) {
      if (row && typeof row._id === "number") {
        weekMap.set(row._id, row.total || 0);
      }
    }

    const weeklyDistribution = weekDays.map((dayName, idx) => ({
      day: dayName,
      total: weekMap.get(idx + 1) || 0,
    }));

    return res.status(StatusCodes.OK).json({
      success: true,
      contractors: {
        total: totalContractors,
        pending: totalPending,
        approved: totalApproved,
        rejected: totalRejected,
        registeredThisMonth: contractorsThisMonth,
        totalPercentage: totalContractors ? "100.00" : "0.00",
        pendingPercentage: pct(totalPending),
        approvedPercentage: pct(totalApproved),
        rejectedPercentage: pct(totalRejected),
        weeklyDistribution,
      },
      levels: {
        total: totalLevels,
      },
      users: {
        total: totalUsers,
      },
      groups: {
        total: totalGroups,
      },
    });
  } catch (error) {
    console.error("Error in getDashboard:", error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(server_error);
  }
};

module.exports = { getDashboard };
