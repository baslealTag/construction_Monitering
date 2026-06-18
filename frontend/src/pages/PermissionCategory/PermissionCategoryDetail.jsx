import { useNavigate, useParams } from "react-router-dom";
import { Calendar, ChevronLeft, Search, User } from "lucide-react";
import MainContentWrapper from "../common/MainContentWrapper";
import StickyHeader from "../common/StickyHeader";
import { Input } from "../../components/ui/input";
import Accordion from "../common/Accordion";
import RecordCount from "../common/RecordCount";
import { Label } from "@radix-ui/react-label";
import { useState, useMemo, useEffect } from "react";
import Pagination from "../Pagination";
import UserBadge from "../UserBadge";
import { useDispatch, useSelector } from "react-redux";
import { getEthiopianDate, languageTranslate } from "@/utils/data";
import { getPermissionCategoryDetail } from "@/utils/dataFetch";
import PermissionCategoryDetailSkeleton from "./PermissionCategoryDetailSkeleton";
import { appactions } from "@/REDUX/slices/appSlice";

const PER_PAGE = 8;

const PermissionCategoryDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const appState = useSelector((state) => state.app);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [perCatDetail, setPermCatDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dispatch(
      appactions.setNavTitle({
        title: languageTranslate(appState?.language, "groupPermissions"),
      }),
    );
  }, [dispatch, appState]);
  useEffect(() => {
    const fetchCategoryDetail = async () => {
      try {
        setLoading(true);
        const token = sessionStorage.getItem("tID");
        const result = await getPermissionCategoryDetail(token, id);
        setPermCatDetail(result?.perCatgoryDetail || result);
      } catch {
        setPermCatDetail([]);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchCategoryDetail();
    }
  }, [id]);

  const category = perCatDetail || {
    name: "",
    createdBy: {
      fullname: "",
      picture: "",
      email: "",
    },
    createdAt: "",
    permissions: [],
  };

  const permissionsList = useMemo(() => {
    if (!category?.permissions) return [];

    if (Array.isArray(category.permissions)) {
      return category.permissions.map((perm, index) => ({
        _id: `perm-${index}`,
        name:
          typeof perm === "string" ? perm : perm.name || "Unknown Permission",
      }));
    }

    return [];
  }, [category?.permissions]);

  const filteredPermissions = useMemo(() => {
    if (!searchTerm) return permissionsList;
    return permissionsList.filter((p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [searchTerm, permissionsList]);

  const totalPages = Math.ceil(filteredPermissions.length / PER_PAGE);
  const paginatedPermissions = useMemo(() => {
    const start = (currentPage - 1) * PER_PAGE;
    return filteredPermissions.slice(start, start + PER_PAGE);
  }, [filteredPermissions, currentPage]);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) return <PermissionCategoryDetailSkeleton />;

  return (
    <MainContentWrapper>
      {/* Sticky Header */}
      <StickyHeader
        width="calc(100vw - 288px - 57px)"
        left="318px"
        className="border-b border-neutral-50"
      >
        <div className="flex items-center custom-gap-12">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center justify-center hover:text-neutral-700 transition-colors cursor-pointer"
          >
            <ChevronLeft size={32} />
          </button>
          <h1 className="text-[clamp(14px,1.5vw,20px)] font-bold text-neutral-700">
            {languageTranslate(appState?.language, "permissionCategoryDetails")}
          </h1>
        </div>
      </StickyHeader>

      {/* Basic Info */}
      <div className="flex flex-col bg-white dark:bg-black rounded-[clamp(4px,1vw,10px)] p-[clamp(6px,1vw,14px)] gap-[clamp(6px,1vw,14px)] shadow-[0px_6px_15px_-2px_#10182814]">
        <div className="p-[clamp(6px,1vw,14px)] flex gap-[clamp(6px,1vw,14px)]">
          <div className="w-full border-b border-t-neutral-100">
            <h2 className="custom-text-14 font-bold leading-[140%] text-neutral-700">
              {languageTranslate(appState?.language, "generalInformation")}
            </h2>

            <div className="grid md:grid-cols-2 custom-gap-14">
              <div className="flex flex-col custom-gap-4 custom-py-14">
                <p
                  className={`text-sm normal leading-5 tracking-normal align-middle capitalize text-primary-800`}
                >
                  {languageTranslate(
                    appState?.language,
                    "permissionCategoryName",
                  )}
                </p>
                <p className="text-neutral-900 custom-px-12 font-bold custom-text-14 leading-5">
                  {category.permissionCategory?.name || "-"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Permissions Section */}
      <div className="w-full flex flex-col bg-white dark:bg-black rounded-[clamp(4px,1vw,10px)] p-[clamp(6px,1vw,14px)] gap-[clamp(6px,1vw,14px)] shadow-[0px_6px_15px_-2px_#10182814]">
        <div className="w-full p-[clamp(6px,1.5vw,14px)] flex gap-[clamp(6px,2vw,20px)]">
          <div className="w-full flex flex-col gap-[clamp(6px,2vw,20px)]">
            <h1 className="text-[clamp(10px,1.5vw,14px)] font-bold text-neutral-700">
              {languageTranslate(appState?.language, "permissionsInformation")}
            </h1>

            <Accordion
              headerTitle={languageTranslate(appState?.language, "permissions")}
              headerRightContent={
                <RecordCount
                  title={languageTranslate(
                    appState?.language,
                    "totalPermissions",
                  )}
                  total={permissionsList.length}
                  color="text-neutral-900"
                  bold="font-bold"
                />
              }
              className="border border-neutral-200 rounded-[clamp(4px,1vw,10px)]"
            >
              <div className="flex flex-col gap-[clamp(6px,1vw,14px)] p-[clamp(6px,1vw,14px)] w-full">
                {/* Search Bar */}
                <div className="grid grid-cols-[5fr_1fr] gap-2">
                  <div className="min-w-full">
                    <div className="relative w-full">
                      <Search
                        className="absolute top-2.5 left-3 text-neutral-400"
                        height={16}
                        width={16}
                      />
                      <Input
                        type="text"
                        placeholder={languageTranslate(
                          appState?.language,
                          "searchByPermissionName",
                        )}
                        value={searchTerm}
                        onChange={(e) => {
                          setSearchTerm(e.target.value);
                          setCurrentPage(1);
                        }}
                        className="px-10 bg-neutral-50 outline-0 border border-neutral-100 ring-0 focus:ring-0 focus:border focus:border-primary-brandBlue focus:outline-0 focus:shadow-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Single Category with Permissions */}
                <div className="rounded-[10px] mt-3.5">
                  <div className="border rounded-[10px]">
                    {/* Category Header */}
                    <div className="bg-primary-50 font-bold h-14 rounded-t-[10px] flex justify-start items-center custom-pl-14 gap-x-2 text-sm">
                      <h3>
                        {category?.permissionCategory?.name ||
                          "Permission Category"}
                      </h3>
                      {filteredPermissions.length > 0 && (
                        <span className="text-xs bg-neutral-100 px-2 py-1 rounded">
                          {filteredPermissions.length}{" "}
                          {languageTranslate(appState?.language, "permissions")}
                        </span>
                      )}
                    </div>

                    {/* Permissions Grid - Single column for better readability */}
                    <div className="grid grid-cols-1">
                      {paginatedPermissions?.length > 0 ? (
                        paginatedPermissions?.map((permission) => (
                          <div
                            key={permission._id}
                            className="flex items-center gap-3 p-3 transition-colors h-16 border-b border-neutral-100 last:border-b-0"
                          >
                            <Label className="flex-1 text-sm text-neutral-900">
                              {permission.name}
                            </Label>
                          </div>
                        ))
                      ) : (
                        <div className="col-span-3 p-8 text-center text-neutral-500">
                          No permissions available in this category
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {totalPages > 1 && (
                  <Pagination
                    page={currentPage}
                    totalPages={totalPages}
                    setPage={setCurrentPage}
                  />
                )}
              </div>
            </Accordion>
          </div>
        </div>
      </div>

      {/* Extra Info */}
      <div className="flex flex-col bg-white dark:bg-black rounded-[clamp(4px,1vw,10px)] p-[clamp(6px,1vw,14px)] gap-[clamp(6px,1vw,14px)] shadow-[0px_6px_15px_-2px_#10182814]">
        <div className="p-[clamp(6px,1vw,14px)] gap-[clamp(6px,1vw,14px)]">
          <div className="w-full border-b border-t-neutral-100">
            <h2 className="custom-text-14 font-bold leading-[140%] text-neutral-700">
              {languageTranslate(appState?.language, "detailedInformation")}
            </h2>

            <div className="space-y-0">
              {category?.permissionCategory?.createdBy && (
                <div className="custom-py-14 flex custom-gap-10 border-b border-neutral-200">
                  <User className="text-primary-800 custom-icon-32 shrink-0" />
                  <div className="flex flex-col custom-gap-4">
                    <p
                      className={`text-sm normal leading-5 tracking-normal text-primary-800 align-middle capitalize`}
                    >
                      {languageTranslate(appState?.language, "createdBy")}
                    </p>
                    <div className="my-1">
                      <UserBadge
                        name={
                          category?.permissionCategory.createdBy?.fullname ||
                          "-"
                        }
                        avatarSrc={
                          category?.permissionCategory.createdBy?.picture
                            ? `${
                                import.meta.env.VITE_APP_BACKEND_IMAGES
                              }/Media/UserPictures/${category?.permissionCategory.createdBy.picture}`
                            : undefined
                        }
                        position={
                          category?.permissionCategory.createdBy?.email || "-"
                        }
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="custom-py-14 flex custom-gap-10 border-b border-neutral-50">
                <Calendar className="text-primary-800 custom-icon-32 shrink-0" />
                <div className="flex-1">
                  <p
                    className={`text-sm normal leading-5 tracking-normal text-primary-800 align-middle capitalize`}
                  >
                    {languageTranslate(appState?.language, "createdAt")}
                  </p>
                  <p className="text-neutral-900 font-bold text-nowrap custom-text-14 leading-5 custom-px-12">
                    {appState?.language === "en"
                      ? category?.permissionCategory?.createdAt
                        ? formatDate(category?.permissionCategory?.createdAt)
                        : "-"
                      : getEthiopianDate(
                          category?.permissionCategory?.createdAt,
                        )?.formatted}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainContentWrapper>
  );
};

export default PermissionCategoryDetail;
