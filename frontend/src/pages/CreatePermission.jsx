import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Key,
  PlusCircle,
  Edit2,
  Trash2,
  Check,
  Loader2,
  X,
  List,
} from "lucide-react";
import { toast } from "sonner";
import { StatusCodes } from "http-status-codes";

const CreatePermission = () => {
  const navigate = useNavigate();

  // Tabs: 'create' | 'view'
  const [activeTab, setActiveTab] = useState("create");

  // Create Form State
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    code_name: "",
    category: "",
  });

  // Categories Dropdown State
  const [categoriesList, setCategoriesList] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);

  // View/Edit State
  const [permissionsList, setPermissionsList] = useState([]);
  const [fetchingPermissions, setFetchingPermissions] = useState(false);
  const [editingPermission, setEditingPermission] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
    code_name: "",
    category: "",
  });
  const [updating, setUpdating] = useState(false);

  // Fetch Categories for the dropdown
  const fetchCategories = async () => {
    setLoadingCategories(true);
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        `${import.meta.env.VITE_FRONTENDHOST}/permcategory_api/all_no_prm`,
        {
          headers: {
            GET_GALLPERMCATEGORY_API:
              import.meta.env.VITE_GET_GALLPERMCATEGORY_API ||
              import.meta.env.VITE_GET_CRPERMCATEGORY_API,
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (res.status === StatusCodes.OK) {
        setCategoriesList(
          Array.isArray(res.data) ? res.data : res.data.categories || [],
        );
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
      toast.error("Failed to load permission categories.");
    } finally {
      setLoadingCategories(false);
    }
  };

  // Fetch Permissions for View Tab
  const fetchPermissions = async () => {
    setFetchingPermissions(true);
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        `${import.meta.env.VITE_FRONTENDHOST}/perm_api/all_no_prm`,
        {
          headers: {
            GET_GALLPERM_API:
              import.meta.env.VITE_GET_GALLPERM_API ||
              import.meta.env.VITE_GET_CRPERM_API,
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (res.status === StatusCodes.OK) {
        setPermissionsList(
          Array.isArray(res.data) ? res.data : res.data.permissions || [],
        );
      }
    } catch (err) {
      console.error("Error fetching permissions:", err);
      toast.error("Failed to fetch permissions.");
    } finally {
      setFetchingPermissions(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (activeTab === "view") {
      fetchPermissions();
    }
  }, [activeTab]);

  // Create Permission Submit
  const handleCreatePermission = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Permission Name is required.");
      return;
    }
    if (!formData.code_name.trim()) {
      toast.error("Code Name is required.");
      return;
    }
    if (!formData.category) {
      toast.error("Please select a Permission Category.");
      return;
    }

    setLoading(true);
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.post(
        `${import.meta.env.VITE_FRONTENDHOST}/perm_api/create`,
        formData,
        {
          headers: {
            GET_CRPERM_API: import.meta.env.VITE_GET_CRPERM_API,
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (res.status === StatusCodes.CREATED || res.status === StatusCodes.OK) {
        toast.success(
          res.data?.Message_en ||
            res.data?.message ||
            "Permission created successfully.",
        );
        setFormData({ name: "", code_name: "", category: "" });
        setActiveTab("view");
      }
    } catch (err) {
      const msg =
        err?.response?.data?.Message_en ||
        err?.response?.data?.message ||
        "Failed to create permission.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Open Edit Form
  const handleEditClick = (perm) => {
    setEditingPermission(perm);
    setEditFormData({
      name: perm.name || "",
      code_name: perm.code_name || "",
      category: perm.category?._id || perm.category || "",
    });
  };

  // Update Permission Submit
  const handleUpdatePermission = async (e) => {
    e.preventDefault();
    if (!editFormData.name.trim()) {
      toast.error("Permission Name is required.");
      return;
    }
    if (!editFormData.code_name.trim()) {
      toast.error("Code Name is required.");
      return;
    }
    setUpdating(true);
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.put(
        `${import.meta.env.VITE_FRONTENDHOST}/perm_api/update/${editingPermission._id}`,
        editFormData,
        {
          headers: {
            GET_UPDPERM_API:
              import.meta.env.VITE_GET_UPDPERM_API ||
              import.meta.env.VITE_GET_CRPERM_API,
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (res.status === StatusCodes.OK) {
        toast.success("Permission updated successfully.");
        setEditingPermission(null);
        fetchPermissions();
      }
    } catch (error) {
      toast.error(
        error.response?.data?.Message_en ||
          error.response?.data?.message ||
          "Failed to update permission.",
      );
    } finally {
      setUpdating(false);
    }
  };

  // Soft Delete Notice
  const handleDeleteClick = (perm) => {
    toast(`Are you sure you want to delete "${perm.name}"?`, {
      action: {
        label: "Acknowledge",
        onClick: () => {
          toast.info(
            "Hard deletion is not supported for permissions. Please restrict usage via roles/groups.",
          );
        },
      },
      cancel: { label: "Dismiss" },
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex flex-col p-6">
      <div className="w-full max-w-6xl mx-auto">
        {/* Header & Tabs */}
        <div className="flex items-center justify-between mb-6 bg-slate-900/80 backdrop-blur-md p-3 rounded-2xl border border-slate-700/50 shadow-lg">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm px-4"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>

          <div className="flex gap-2 bg-slate-800/80 p-1.5 rounded-xl border border-slate-700/50">
            <button
              onClick={() => {
                setActiveTab("create");
                setEditingPermission(null);
              }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "create" && !editingPermission
                  ? "bg-blue-600 text-white shadow-lg"
                  : "text-slate-400 hover:text-white hover:bg-slate-700/50"
              }`}
            >
              <PlusCircle size={16} /> Create Permission
            </button>
            <button
              onClick={() => {
                setActiveTab("view");
                setEditingPermission(null);
              }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "view" || editingPermission
                  ? "bg-blue-600 text-white shadow-lg"
                  : "text-slate-400 hover:text-white hover:bg-slate-700/50"
              }`}
            >
              <List size={16} /> View Permissions
            </button>
          </div>
        </div>

        {/* Edit Permission View */}
        {editingPermission ? (
          <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden mt-6">
            <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/20 border-b border-slate-700/50 p-6 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-600/20 rounded-lg border border-blue-500/30">
                  <Edit2 className="text-blue-400" size={22} />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">
                    Edit Permission
                  </h1>
                  <p className="text-slate-400 text-sm">
                    Update details for {editingPermission.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingPermission(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleUpdatePermission} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">
                    Permission Name *
                  </label>
                  <input
                    type="text"
                    value={editFormData.name}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, name: e.target.value })
                    }
                    className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">
                    Code Name *
                  </label>
                  <input
                    type="text"
                    value={editFormData.code_name}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        code_name: e.target.value,
                      })
                    }
                    className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">
                    Category
                  </label>
                  <select
                    value={editFormData.category}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        category: e.target.value,
                      })
                    }
                    className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white appearance-none"
                  >
                    <option value="" className="bg-slate-800">
                      Select a Category
                    </option>
                    {categoriesList.map((cat) => (
                      <option
                        key={cat._id}
                        value={cat._id}
                        className="bg-slate-800"
                      >
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingPermission(null)}
                  className="flex-1 py-2.5 rounded-lg border border-slate-600/50 text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="flex-1 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {updating ? (
                    <Loader2 className="animate-spin" size={16} />
                  ) : (
                    <Check size={16} />
                  )}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        ) : activeTab === "create" ? (
          /* CREATE PERMISSION FORM */
          <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden mt-2">
            <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/20 border-b border-slate-700/50 p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-600/20 rounded-lg border border-blue-500/30">
                  <Key className="text-blue-400" size={22} />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">
                    Create New Permission
                  </h1>
                  <p className="text-slate-400 text-sm">
                    Define a new system access level and its identifier.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleCreatePermission} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">
                    Permission Name *
                  </label>
                  <input
                    name="name"
                    type="text"
                    placeholder="e.g. View Users"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">
                    Code Name *
                  </label>
                  <input
                    name="code_name"
                    type="text"
                    placeholder="e.g. view_users"
                    value={formData.code_name}
                    onChange={(e) =>
                      setFormData({ ...formData, code_name: e.target.value })
                    }
                    className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">
                    Category *
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white text-sm focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all appearance-none"
                  >
                    <option value="" className="bg-slate-800">
                      Select Category
                    </option>
                    {loadingCategories ? (
                      <option disabled className="bg-slate-800">
                        Loading...
                      </option>
                    ) : (
                      categoriesList.map((cat) => (
                        <option
                          key={cat._id}
                          value={cat._id}
                          className="bg-slate-800"
                        >
                          {cat.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="py-2.5 px-8 rounded-lg bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-60 flex items-center justify-center gap-2 font-medium ml-auto"
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={16} />
                  ) : (
                    <PlusCircle size={16} />
                  )}
                  {loading ? "Creating..." : "Create Permission"}
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* VIEW PERMISSIONS TAB */
          <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden mt-2">
            <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/20 border-b border-slate-700/50 p-6 flex justify-between items-center">
              <div>
                <h1 className="text-xl font-bold text-white">
                  System Permissions
                </h1>
                <p className="text-slate-400 text-sm">
                  Manage all existing access level identifiers.
                </p>
              </div>
              <div className="text-slate-300 bg-slate-800/80 px-4 py-1.5 rounded-full border border-slate-700 flex gap-2">
                <span>Total:</span>
                <span className="text-white font-bold">
                  {permissionsList.length}
                </span>
              </div>
            </div>

            <div className="p-6 overflow-x-auto">
              {fetchingPermissions ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="animate-spin text-slate-500" size={32} />
                </div>
              ) : permissionsList.length === 0 ? (
                <div className="text-center py-10 text-slate-500">
                  No permissions found.
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-700/50 text-slate-400 text-sm">
                      <th className="pb-3 px-2 font-medium">Permission Name</th>
                      <th className="pb-3 px-2 font-medium">Code Name</th>
                      <th className="pb-3 px-2 font-medium">Category</th>
                      <th className="pb-3 px-2 font-medium">Created By</th>
                      <th className="pb-3 px-2 font-medium text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {permissionsList.map((perm) => (
                      <tr
                        key={perm._id}
                        className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="py-4 px-2 text-white font-medium capitalize text-sm">
                          {perm.name}
                        </td>
                        <td className="py-4 px-2 text-slate-300 text-sm font-mono text-blue-400">
                          {perm.code_name}
                        </td>
                        <td className="py-4 px-2">
                          <span className="bg-slate-700/50 text-slate-300 px-2 py-1 rounded-md text-xs font-medium border border-slate-600/50">
                            {perm.category?.name || "-"}
                          </span>
                        </td>
                        <td className="py-4 px-2 text-slate-400 text-sm">
                          {perm.createdBy?.fullname || "-"}
                        </td>
                        <td className="py-4 px-2 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleEditClick(perm)}
                              className="p-2 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 hover:text-blue-300 rounded-lg transition-colors"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(perm)}
                              className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 rounded-lg transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreatePermission;
