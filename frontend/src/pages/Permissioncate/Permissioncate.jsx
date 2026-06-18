import axios from "axios";
import { ArrowLeft, Loader2, Eye } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { StatusCodes } from "http-status-codes";

const Permissioncate = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();

  const fetchCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_FRONTENDHOST}/permcategory_api/all_no_prm`,
        {
          headers: {
            GET_GALLPERMCATEGORY_API: import.meta.env
              .VITE_GET_GALLPERMCATEGORY_API,
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          },
        },
      );
      if (res.status === StatusCodes.OK) {
        const dataList = Array.isArray(res.data)
          ? res.data
          : res.data.permissionCategories || [];
        setCategories(dataList);
      }
    } catch (err) {
      setError(err);
      toast.error("Failed to load permission categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return (
    <div className="flex flex-col border border-slate-300 bg-slate-200 h-full rounded-sm p-4 gap-4">
      <div className="bg-white flex h-14 w-full items-center justify-between rounded-md px-4 shadow">
        <p className="text-blue-600 font-bold text-lg font-heading">
          Permission Categories
        </p>
        <p className="text-slate-600 font-bold tracking-tight flex items-center gap-2">
          <span> Total: </span>
          <div className="rounded-full  w-5 h-5 flex justify-center items-center bg-blue-600 text-white">
            {categories.length}
          </div>
        </p>
      </div>

      <div className="bg-white rounded-md shadow flex-1 overflow-auto">
        {loading ? (
          <div className="flex justify-center items-center h-full min-h-[200px]">
            <Loader2 className="animate-spin h-8 w-8 text-blue-500" />
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-100 text-slate-700 text-sm">
              <tr>
                <th className="p-4 border-b font-semibold">
                  Permission Category Name
                </th>
                <th className="p-4 border-b font-semibold">Created by</th>
                <th className="p-4 border-b font-semibold">Created time</th>
                <th className="p-4 border-b font-semibold text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center p-6 text-slate-500">
                    No categories found.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr
                    key={cat._id}
                    className="hover:bg-slate-50 border-b cursor-pointer transition-colors"
                    onClick={() => navigate(`/perm_category/${cat._id}`)}
                  >
                    <td className="p-4 font-medium text-slate-900">
                      {cat.name}
                    </td>
                    <td className="p-4 text-slate-600">
                      {cat.createdBy?.fullname || cat.createdBy || "N/A"}
                    </td>
                    <td className="p-4 text-slate-600">
                      {cat.createdAt
                        ? new Date(cat.createdAt).toLocaleDateString()
                        : "N/A"}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        className="text-blue-500 cursor-pointer hover:text-blue-700 p-2 rounded hover:bg-blue-50 transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Permissioncate;
