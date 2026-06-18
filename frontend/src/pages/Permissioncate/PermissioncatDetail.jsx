import axios from "axios";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  User,
  Mail,
  Briefcase,
  Calendar,
  Shield,
} from "lucide-react";
import { toast } from "sonner";
import { StatusCodes } from "http-status-codes";

const PermissioncatDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategoryDetails = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_FRONTENDHOST}/permcategory_api/category/${id}`,
          {
            headers: {
              GET_GPERMCATEGORY_API: import.meta.env.VITE_GET_GPERMCATEGORY_API,
              Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            },
          },
        );
        if (res.status === StatusCodes.OK) {
          setData(res.data);
        }
      } catch (err) {
        toast.error("Failed to fetch category details");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full min-h-[400px]">
        <Loader2 className="animate-spin h-10 w-10 text-blue-500" />
      </div>
    );
  }

  if (!data || !data.permissionCategory) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px] gap-4">
        <p className="text-xl text-slate-500">Category not found</p>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Go Back
        </button>
      </div>
    );
  }

  const { permissionCategory, permissions } = data;
  const { name, createdBy, createdAt } = permissionCategory;

  return (
    <div className="flex flex-col gap-6 p-6 h-full w-full max-w-5xl mx-auto">
      <div className="flex items-center gap-1">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 cursor-pointer text-slate-600 hover:text-slate-900  px-3 py-1.5 rounded-md transition"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold tracking-tight text-slate-800">
          <span className="text-blue-600">{name}</span>
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Creator Details Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col gap-4">
          <h2 className="text-xl font-semibold border-b pb-2 flex items-center gap-2 text-slate-800">
            <User className="w-5 h-5 text-blue-500" /> Creator Details
          </h2>
          {createdBy ? (
            <div className="flex flex-col gap-3 text-slate-700">
              <div className="flex items-center gap-3">
                <User className="w-4 h-4 text-slate-400" />
                <span className="font-medium text-slate-900 w-24">Name:</span>
                <span>{createdBy.fullname || "N/A"}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-slate-400" />
                <span className="font-medium text-slate-900 w-24">Email:</span>
                <span>{createdBy.email || "N/A"}</span>
              </div>
              <div className="flex items-center gap-3">
                <Briefcase className="w-4 h-4 text-slate-400" />
                <span className="font-medium text-slate-900 w-24">
                  Position:
                </span>
                <span>{createdBy.position || "N/A"}</span>
              </div>
            </div>
          ) : (
            <p className="text-slate-500 italic">
              No creator details available
            </p>
          )}
        </div>

        {/* Metadata Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col gap-4">
          <h2 className="text-xl font-semibold border-b pb-2 flex items-center gap-2 text-slate-800">
            <Calendar className="w-5 h-5 text-blue-500" /> Timestamp
          </h2>
          <div className="flex items-center gap-3 text-slate-700 mt-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span className="font-medium text-slate-900 w-24">Created At:</span>
            <span>
              {createdAt ? new Date(createdAt).toLocaleString() : "N/A"}
            </span>
          </div>
        </div>
      </div>

      {/* Permissions List */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col gap-4">
        <h2 className="text-xl font-semibold border-b pb-2 flex items-center gap-2 text-slate-800">
          <Shield className="w-5 h-5 text-blue-500" /> Associated Permissions (
          {permissions?.length || 0})
        </h2>
        {permissions && permissions.length > 0 ? (
          <div className="flex flex-wrap gap-2 mt-2">
            {permissions.map((perm, idx) => (
              <span
                key={idx}
                className="bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full text-sm font-medium"
              >
                {perm}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-slate-500 italic mt-2">
            No permissions found under this category.
          </p>
        )}
      </div>
    </div>
  );
};

export default PermissioncatDetail;
