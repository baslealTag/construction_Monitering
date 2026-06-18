import React, { useEffect, useState } from "react";
import { ChevronDown, ChevronLeft, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useDebounce } from "use-debounce";

import StickyHeader from "../common/StickyHeader";
import MainContentWrapper from "../common/MainContentWrapper";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@radix-ui/react-dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Pagination from "../Pagination";
import HorizontalTab from "../common/HorizontalTab";
import {
  languageTranslate,
  categoryHeaders,
  groupTabItems,
} from "../../utils/data";
import ButtonIconFilledPrimary from "../common/Buttons/ButtonIconFilledPrimary";
import PermissionCategorySkeleton from "./PermissionCategorySkeleton";
import ServerError from "../ServerError";
import RecordCount from "../common/RecordCount";
import { MdClear } from "react-icons/md";
import { appactions } from "@/REDUX/slices/appSlice";
import { checkPermission, hasPermission } from "@/utils/checkPermission";
import { fetchPermissionCategories } from "@/REDUX/slices/permissionCategory/permissionCategories";
import {
  getGroupsPermission,
  getPermCategoryDetailPermission,
  getPermCategoryPermission,
  getPermissions,
} from "@/utils/permissions";
import { useAdminSectionRedirect } from "@/hooks/useAdminSectionRedirect";

const LOCAL_KEY = "perm_category_filter";

const PermissionCategory = () => {
  useAdminSectionRedirect("/groups", [
    { path: "/groups", perms: getGroupsPermission },
    { path: "/users/permissioncategory", perms: getPermCategoryPermission },
    { path: "/users/permissions", perms: getPermissions },
  ]);

  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const userState = useSelector((state) => state.user);
  const [searchParams, setSearchParams] = useSearchParams();

  const appState = useSelector((state) => state.app);
  const permissionCategoriesState = useSelector(
    (state) => state?.permissionCategories,
  );
  const userPermissionState = useSelector((state) => state?.userPermission);

  const loadFilters = () => {
    if (!location.pathname.startsWith("/groups/permissioncategory"))
      return null;
    const stored = localStorage.getItem(LOCAL_KEY);
    if (!stored) return null;
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  };

  const storedFilters = loadFilters();
  const [name, setName] = useState(
    storedFilters?.name ?? searchParams.get("name") ?? "",
  );
  const [sort, setSort] = useState(
    storedFilters?.sort ?? searchParams.get("sort") ?? "-1",
  );

  const [page, setPage] = useState(() => {
    const stored = storedFilters?.page;
    if (stored !== undefined) {
      const p = parseInt(stored, 10);
      return !isNaN(p) && p > 0 ? p : 1;
    }
    const p = parseInt(searchParams.get("page") ?? "1", 10);
    return !isNaN(p) && p > 0 ? p : 1;
  });

  const [debouncedName] = useDebounce(name, 500);

  useEffect(() => {
    if (!location.pathname.startsWith("/groups/permissioncategory")) return;

    const filterObj = { name, sort, page };
    localStorage.setItem(LOCAL_KEY, JSON.stringify(filterObj));

    const params = {};
    if (name) params.name = name;
    params.sort = sort;
    if (page > 1) params.page = page.toString();

    setSearchParams(params, { replace: true });
  }, [name, sort, page, location.pathname, setSearchParams]);

  useEffect(() => {
    if (!location.pathname.startsWith("/groups/permissioncategory")) return;

    let changed = false;
    const newParams = { ...Object.fromEntries(searchParams) };

    if (sort && !["-1", "1"].includes(sort)) {
      setSort("-1");
      newParams.sort = "-1";
      changed = true;
    }
    if (page < 1 || isNaN(page)) {
      setPage(1);
      delete newParams.page;
      changed = true;
    }

    if (changed) {
      localStorage.setItem(
        LOCAL_KEY,
        JSON.stringify({ name, sort: "-1", page: 1 }),
      );
      setSearchParams(newParams, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort, page, searchParams, setSearchParams, location.pathname]);

  useEffect(() => {
    if (!location.pathname.startsWith("/groups/permissioncategory")) {
      setName("");
      setSort("-1");
      setPage(1);
      localStorage.removeItem(LOCAL_KEY);
      setSearchParams({}, { replace: true });
    }
  }, [location.pathname, setSearchParams]);

  useEffect(() => {
    if (location.pathname.startsWith("/groups/permissioncategory")) {
      dispatch(
        fetchPermissionCategories({
          page,
          sort: Number(sort),
          name: debouncedName || "",
        }),
      );
    }
  }, [page, sort, debouncedName, dispatch, location.pathname]);

  useEffect(() => {
    dispatch(
      appactions.setNavTitle({
        title: languageTranslate(appState?.language, "groupPermissions"),
      }),
    );
  }, [dispatch, appState?.language]);

  const userPermissions =
    userPermissionState?.userPermissions?.map((p) => p?.code_name) || [];
  const filteredTabItems =
    userState?.user?.isSuperAdmin === "yes"
      ? groupTabItems
      : groupTabItems?.filter((tab) => hasPermission(tab, userPermissions));
  const checkPermissionCategoryDetailPermission = checkPermission(
    userPermissions,
    getPermCategoryDetailPermission,
    "any",
  );

  const [visibleColumns, setVisibleColumns] = useState(
    categoryHeaders.reduce((acc, h) => ({ ...acc, [h.key]: true }), {}),
  );
  const toggleColumn = (key) => {
    setVisibleColumns((prev) => ({ ...prev, [key]: !prev[key] }));
  };
  const someHidden = Object.values(visibleColumns).some((v) => !v);

  const categories =
    permissionCategoriesState?.permissionCategories?.permissionCategories || [];
  const totalCategories =
    permissionCategoriesState?.permissionCategories
      ?.totalPermissionCategories || 0;
  const totalPages =
    permissionCategoriesState?.permissionCategories?.totalPages || 1;

  const handleClearFilters = () => {
    setName("");
    setSort("-1");
    setPage(1);
    localStorage.removeItem(LOCAL_KEY);
    setSearchParams({}, { replace: true });
  };

  if (permissionCategoriesState?.error) return <ServerError />;

  return (
    <MainContentWrapper>
      <HorizontalTab
        tabItems={filteredTabItems}
        activeTab="permission category"
        padding="pt-5"
      />

      <StickyHeader width="calc(100vw - 288px - 57px)" left="318px">
        <div className="flex items-center custom-gap-12">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center justify-center hover:text-primary-800 transition-colors cursor-pointer"
          >
            <ChevronLeft className="custom-icon-32" />
          </button>
          <h1 className="custom-text-20 font-bold text-neutral-700">
            {languageTranslate(appState?.language, "permissionCategory")}
          </h1>
        </div>
      </StickyHeader>

      <div className="grid custom-gap-14 rounded-[clamp(4px,2vw,10px)] bg-white dark:bg-black shadow-[0_6px_15px_-2px_#10182814] custom-p-14">
        <div className="grid p-[clamp(6px,2vw,14px)] gap-6">
          <div className="flex items-center justify-between">
            <RecordCount
              title={languageTranslate(appState.language, "totalCategories")}
              total={totalCategories}
              color="text-primary-800"
              bold="font-bold"
            />
            <div className="flex items-center gap-2 justify-end col-span-2">
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="border border-primary-700 text-primary-700">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="-1">
                    {languageTranslate(appState.language, "latest")}
                  </SelectItem>
                  <SelectItem value="1">
                    {languageTranslate(appState.language, "oldest")}
                  </SelectItem>
                </SelectContent>
              </Select>

              <Button
                onClick={handleClearFilters}
                variant="outline"
                size="sm"
                className="flex items-center gap-2 border hover:bg-primary-100 border-primary-700 text-primary-700"
              >
                <MdClear />
                <span className="hidden md:block">
                  {languageTranslate(appState.language, "resetFilter")}
                </span>
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2 border hover:bg-primary-100 border-primary-700 text-primary-700"
                  >
                    <Eye className="w-4 h-4" />
                    <span className="hidden md:block">
                      {languageTranslate(appState.language, "columns")}
                    </span>
                    {someHidden && (
                      <span className="ml-1 text-xs bg-primary-500 text-white rounded-full w-5 h-5 flex items-center justify-center">
                        {Object.values(visibleColumns).filter(Boolean).length}
                      </span>
                    )}
                    <ChevronDown className="w-4 h-4 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-56 p-3 rounded-lg shadow-xl border z-100 bg-white dark:bg-black"
                >
                  {categoryHeaders.map((header) => (
                    <DropdownMenuCheckboxItem
                      key={header.key}
                      checked={visibleColumns[header.key]}
                      onCheckedChange={() => toggleColumn(header.key)}
                      className="flex items-center gap-3 rounded-md px-3 py-2 cursor-pointer hover:bg-primary-50"
                    >
                      {visibleColumns[header.key] ? (
                        <Eye className="w-4 h-4 text-primary-700" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-gray-400" />
                      )}
                      <span className="text-sm font-medium text-primary-700">
                        {appState.language === "en" && header.label[0]}
                        {appState.language === "am" && header.label[1]}
                        {appState.language === "or" && header.label[2]}
                        {appState.language === "ti" && header.label[3]}
                        {appState.language === "so" && header.label[4]}
                        {appState.language === "af" && header.label[5]}
                      </span>
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="w-full  grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search by Name */}
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <Input
                placeholder={languageTranslate(
                  appState.language,
                  "searchByName",
                )}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="pl-10 pr-3 py-3 bg-neutral-50 border border-primary-50 text-sm"
              />
            </div>
          </div>

          {permissionCategoriesState?.loading ? (
            <PermissionCategorySkeleton />
          ) : categories.length === 0 ? (
            <div className="text-center py-12 text-neutral-500">
              {languageTranslate(appState.language, "noCategoriesFound")}
            </div>
          ) : (
            <div className="relative overflow-x-auto rounded-[10px] border whitespace-nowrap">
              <table className="w-full bg-white dark:bg-black divide-y divide-neutral-100">
                <thead className="bg-primary-50 text-primary-800">
                  <tr>
                    {categoryHeaders
                      .filter((h) => visibleColumns[h.key])
                      .map((header, index, arr) => (
                        <th
                          key={header.key}
                          className={`
                            px-6 py-4 text-left text-sm font-bold uppercase tracking-wider
                            ${index === 0 ? "rounded-tl-lg" : ""}
                            ${index === arr.length - 1 ? "rounded-tr-lg" : ""}
                          `}
                        >
                          {appState.language === "en" && header.label[0]}
                          {appState.language === "am" && header.label[1]}
                          {appState.language === "or" && header.label[2]}
                          {appState.language === "ti" && header.label[3]}
                          {appState.language === "so" && header.label[4]}
                          {appState.language === "af" && header.label[5]}
                        </th>
                      ))}
                    <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider rounded-tr-lg">
                      {languageTranslate(appState.language, "actions")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {categories.map((item) => (
                    <tr
                      key={item._id}
                      className="hover:bg-primary-50 transition-colors"
                    >
                      {visibleColumns.category_name && (
                        <td className="px-6 py-4 text-sm">
                          {item?.name || "-"}
                        </td>
                      )}
                      {visibleColumns.created_by && (
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={
                                item?.createdBy?.picture
                                  ? `${
                                      import.meta.env.VITE_APP_BACKEND_IMAGES
                                    }/Media/UserPictures/${
                                      item.createdBy.picture
                                    }`
                                  : "/default-avatar.png"
                              }
                              alt="avatar"
                              className="w-8 h-8 rounded-full object-cover"
                            />
                            <div>
                              <div className="text-sm font-medium">
                                {item?.createdBy?.fullname || "Unknown"}
                              </div>
                              <div className="text-xs text-neutral-500">
                                {item?.createdBy?.email || "System"}
                              </div>
                            </div>
                          </div>
                        </td>
                      )}
                      {visibleColumns.created_at && (
                        <td className="px-6 py-4 text-sm whitespace-nowrap">
                          {item?.createdAt
                            ? new Date(item.createdAt).toLocaleDateString(
                                undefined,
                                {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                },
                              )
                            : "-"}
                        </td>
                      )}

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {(userState?.user?.isSuperAdmin === "yes" ||
                            checkPermissionCategoryDetailPermission) && (
                            <ButtonIconFilledPrimary
                              icon={<Eye size={20} />}
                              onClick={() =>
                                navigate(
                                  `/groups/permissioncategory/${item._id}`,
                                )
                              }
                              className="bg-primary-700 hover:bg-primary-900 cursor-pointer text-white"
                            />
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <Pagination page={page} setPage={setPage} totalPages={totalPages} />
          )}
        </div>
      </div>
    </MainContentWrapper>
  );
};

export default PermissionCategory;
