const UserModel = require("../models/User/UserModel");
const PermissionModel = require("../models/Permission/PermissionModel");
const responselanguage = require("../utils/responseLang");
const { StatusCodes } = require("http-status-codes");

// Optional: use originalUrl instead of path to avoid router-mount surprises
const SKIP_ROUTES = new Set([
  "/nfd_api/user_api/login_user",
  "/nfd_api/user_api/forget_password",
  "/nfd_api/user_api/reset_password",
  "/nfd_api/user_api/change_pwd",
]);

async function getEffectivePermissionCodes(userId) {
  // NOTE: populate triggers a 2nd query; still ok for now.
  // Later optimization: use aggregation or denormalize group.lstOfPrms into user.
  const findUser = await UserModel.findById(userId)
    .select("hasChangedPwd isSuperAdmin addPrms restrictedPrms group")
    .populate({ path: "group", select: "lstOfPrms" })
    .lean();

  if (!findUser) {
    return { error: "not_found" };
  }

  if (findUser.hasChangedPwd === "no") {
    return { error: "must_change_password" };
  }

  if (findUser.isSuperAdmin === "yes") {
    return { codes: null, superAdmin: true }; // bypass permission checks
  }

  const groupIds = Array.isArray(findUser?.group?.lstOfPrms)
    ? findUser.group.lstOfPrms
    : [];
  const addIds = Array.isArray(findUser?.addPrms) ? findUser.addPrms : [];
  const restrictedIds = Array.isArray(findUser?.restrictedPrms)
    ? findUser.restrictedPrms
    : [];

  // Union (dedupe) allowed permission IDs
  const allowedSet = new Set(
    [...groupIds, ...addIds].map((id) => id?.toString()).filter(Boolean)
  );

  if (allowedSet.size === 0) {
    return { codes: new Set(), superAdmin: false };
  }

  const allowedIds = Array.from(allowedSet).map((id) => id);
  const restrictedSet = new Set(
    restrictedIds.map((id) => id?.toString()).filter(Boolean)
  );
  const restrictedArr = Array.from(restrictedSet);

  // Single query for permissions
  const perms = await PermissionModel.find({
    _id: { $in: allowedIds, $nin: restrictedArr },
  })
    .select("code_name")
    .lean();

  const codes = new Set(perms.map((p) => p.code_name).filter(Boolean));
  return { codes, superAdmin: false };
}

function buildPermissionMiddleware({ mode }) {
  // mode: "all" (every) or "any" (some)
  return (requiredPermissions) => {
    return async (req, res, next) => {
      try {
        const url = req?.originalUrl || req?.path || "";
        if (SKIP_ROUTES.has(url) || SKIP_ROUTES.has(req?.path)) {
          return next();
        }

        if (!requiredPermissions || !requiredPermissions.length) {
          return res
            .status(StatusCodes.BAD_REQUEST)
            .json(responselanguage?.invalid_request);
        }

        const user = req?.user;
        if (!user?.id) {
          return res
            .status(StatusCodes.UNAUTHORIZED)
            .json(
              responselanguage?.not_authorized ||
                responselanguage?.user_not_authorized
            );
        }

        const result = await getEffectivePermissionCodes(user.id);

        if (result.error === "not_found") {
          return res
            .status(StatusCodes.UNAUTHORIZED)
            .json(responselanguage?.user_account_not_found);
        }

        if (result.error === "must_change_password") {
          return res
            .status(StatusCodes.FORBIDDEN)
            .json(responselanguage?.user_must_change_password);
        }

        if (result.superAdmin) {
          return next();
        }

        const codes = result.codes || new Set();

        const ok =
          mode === "all"
            ? requiredPermissions.every((p) => codes.has(p))
            : requiredPermissions.some((p) => codes.has(p));

        if (!ok) {
          return res
            .status(StatusCodes.FORBIDDEN)
            .json(responselanguage?.user_not_authorized);
        }

        next();
      } catch (error) {
        return res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json(responselanguage?.error_requesting_permission);
      }
    };
  };
}

const checkFullPermission = buildPermissionMiddleware({ mode: "all" });
const checkOrPermissions = buildPermissionMiddleware({ mode: "any" });

module.exports = { checkFullPermission, checkOrPermissions };
