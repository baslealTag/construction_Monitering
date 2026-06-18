import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  ShieldPlus,
  Edit2,
  Trash2,
  Check,
  Loader2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { StatusCodes } from "http-status-codes";

const Creategroup = () => {
  const navigate = useNavigate();

  // Tabs: 'create' | 'view'
  const [activeTab, setActiveTab] = useState("create");

  // Create Form State
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    lstOfPrms: [], // array of permission IDs
  });

  // Permissions Tree
  const [permissionsTree, setPermissionsTree] = useState([]);
  const [loadingTree, setLoadingTree] = useState(false);

  // View/Edit State
  const [groupsList, setGroupsList] = useState([]);
  const [fetchingGroups, setFetchingGroups] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
    status: "active",
    lstOfPrms: [],
  });
  const [updating, setUpdating] = useState(false);

  // Fetch Permissions Tree
  const fetchPermissionsTree = async () => {
    setLoadingTree(true);
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        `${import.meta.env.VITE_FRONTENDHOST}/group_api/permissions_tree`,
        {
          headers: {
            GET_GALLGROUPS_API: import.meta.env.VITE_GET_GALLGROUPS_API,
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (res.status === StatusCodes.OK) {
        setPermissionsTree(res.data || []);
      }
    } catch (err) {
      console.error("Error fetching permissions tree:", err);
      toast.error("Failed to load permissions list.");
    } finally {
      setLoadingTree(false);
    }
  };

  // Fetch Groups
  const fetchGroups = async () => {
    setFetchingGroups(true);
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        `${import.meta.env.VITE_FRONTENDHOST}/group_api/all_no_prm`,
        {
          headers: {
            GET_GALLGROUPS_API: import.meta.env.VITE_GET_GALLGROUPS_API,
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (res.status === StatusCodes.OK) {
        setGroupsList(
          Array.isArray(res.data) ? res.data : res.data.groups || [],
        );
      }
    } catch (err) {
      console.error("Error fetching groups:", err);
      toast.error("Failed to fetch groups.");
    } finally {
      setFetchingGroups(false);
    }
  };

  useEffect(() => {
    fetchPermissionsTree();
  }, []);

  useEffect(() => {
    if (activeTab === "view") {
      fetchGroups();
    }
  }, [activeTab]);

  // Handle Checkbox Toggles for Create
  const handlePermissionToggle = (permId) => {
    setFormData((prev) => {
      const isSelected = prev.lstOfPrms.includes(permId);
      return {
        ...prev,
        lstOfPrms: isSelected
          ? prev.lstOfPrms.filter((id) => id !== permId)
          : [...prev.lstOfPrms, permId],
      };
    });
  };

  // Handle Checkbox Toggles for Edit
  const handleEditPermissionToggle = (permId) => {
    setEditFormData((prev) => {
      const isSelected = prev.lstOfPrms.includes(permId);
      return {
        ...prev,
        lstOfPrms: isSelected
          ? prev.lstOfPrms.filter((id) => id !== permId)
          : [...prev.lstOfPrms, permId],
      };
    });
  };

  // Create Group Submit
  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Group name is required.");
      return;
    }
    if (formData.lstOfPrms.length === 0) {
      toast.error("Please select at least one permission.");
      return;
    }

    setLoading(true);
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.post(
        `${import.meta.env.VITE_FRONTENDHOST}/group_api/create`,
        { name: formData.name, lstOfPrms: formData.lstOfPrms },
        {
          headers: {
            GET_CRGROUP_API: import.meta.env.VITE_GET_CRGROUP_API,
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (res.status === StatusCodes.CREATED || res.status === StatusCodes.OK) {
        toast.success(
          res.data?.Message_en ||
            res.data?.message ||
            "Group created successfully.",
        );
        setFormData({ name: "", lstOfPrms: [] });
        setActiveTab("view");
      }
    } catch (err) {
      const msg =
        err?.response?.data?.Message_en ||
        err?.response?.data?.message ||
        "Failed to create group.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Open Edit Form
  const handleEditClick = (group) => {
    setEditingGroup(group);
    setEditFormData({
      name: group.name || "",
      status: group.status || "active",
      lstOfPrms: group.lstOfPrms?.map((p) => p._id || p) || [],
    });
  };

  // Update Group Submit
  const handleUpdateGroup = async (e) => {
    e.preventDefault();
    if (!editFormData.name.trim()) {
      toast.error("Group name is required.");
      return;
    }
    setUpdating(true);
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.put(
        `${import.meta.env.VITE_FRONTENDHOST}/group_api/update/${editingGroup._id}`,
        {
          name: editFormData.name,
          status: editFormData.status,
          lstOfPrms: editFormData.lstOfPrms,
        },
        {
          headers: {
            GET_UPDGROUP_API:
              import.meta.env.VITE_GET_UPDGROUP_API ||
              import.meta.env.VITE_GET_CRGROUP_API,
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (res.status === StatusCodes.OK) {
        toast.success("Group updated successfully.");
        setEditingGroup(null);
        fetchGroups();
      }
    } catch (error) {
      toast.error(
        error.response?.data?.Message_en ||
          error.response?.data?.message ||
          "Failed to update group.",
      );
    } finally {
      setUpdating(false);
    }
  };

  // Soft Delete Notice
  const handleDeleteClick = (group) => {
    toast(`Are you sure you want to delete "${group.name}"?`, {
      action: {
        label: "Acknowledge",
        onClick: () => {
          toast.info(
            "Hard deletion is not supported. Please edit the group and set status to Inactive.",
          );
        },
      },
      cancel: { label: "Dismiss" },
    });
  };

  // Render Permissions Checkbox Tree
  const renderPermissionsTree = (selectedList, toggleFn, disabled = false) => {
    if (loadingTree) {
      return (
        <div className="flex items-center gap-2 text-slate-400">
          <Loader2 className="animate-spin" size={16} /> Loading permissions...
        </div>
      );
    }
    if (permissionsTree.length === 0) {
      return (
        <div className="text-slate-400 text-sm">
          No permissions found in the system.
        </div>
      );
    }

    return (
      <div className="space-y-6 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
        {permissionsTree.map((category) => (
          <div
            key={category.perm_category_id}
            className="bg-slate-400 p-4 rounded-xl border border-slate-700/50"
          >
            <h3 className="text-sm font-semibold text-blue-400 mb-3">
              {category.perm_category}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {category.perms.map((perm) => {
                const isChecked = selectedList.includes(perm._id);
                return (
                  <label
                    key={perm._id}
                    className="flex items-center gap-3 cursor-pointer group"
                  >
                    <div className="relative flex items-center justify-center">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleFn(perm._id)}
                        disabled={disabled}
                        className="peer sr-only"
                      />
                      <div className="w-5 h-5 rounded border border-slate-600 bg-slate-300 peer-checked:bg-slate-300 peer-checked:border-blue-600 transition-colors"></div>
                      {isChecked && (
                        <Check
                          size={14}
                          className="absolute text-white pointer-events-none"
                        />
                      )}
                    </div>
                    <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
                      {perm.name}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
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
                setEditingGroup(null);
              }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "create" && !editingGroup
                  ? "bg-blue-600 text-white shadow-lg"
                  : "text-slate-400 hover:text-white hover:bg-slate-700/50"
              }`}
            >
              <ShieldPlus size={16} /> Create Group
            </button>
            <button
              onClick={() => {
                setActiveTab("view");
                setEditingGroup(null);
              }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "view" || editingGroup
                  ? "bg-blue-600 text-white shadow-lg"
                  : "text-slate-400 hover:text-white hover:bg-slate-700/50"
              }`}
            >
              <Users size={16} /> View Groups
            </button>
          </div>
        </div>

        {/* Edit Group View */}
        {editingGroup ? (
          <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden mt-6">
            <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/20 border-b border-slate-700/50 p-6 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-600/20 rounded-lg border border-blue-500/30">
                  <Edit2 className="text-blue-400" size={22} />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">Edit Group</h1>
                  <p className="text-slate-400 text-sm">
                    Update details and permissions for {editingGroup.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingGroup(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleUpdateGroup} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">
                    Group Name *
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
                    Status *
                  </label>
                  <select
                    value={editFormData.status}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        status: e.target.value,
                      })
                    }
                    className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <label className="text-sm font-medium text-slate-300">
                  Group Permissions
                </label>
                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
                  {renderPermissionsTree(
                    editFormData.lstOfPrms,
                    handleEditPermissionToggle,
                    updating,
                  )}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingGroup(null)}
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
          /* CREATE GROUP FORM */
          <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden mt-2">
            <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/20 border-b border-slate-700/50 p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-600/20 rounded-lg border border-blue-500/30">
                  <ShieldPlus className="text-blue-400" size={22} />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">
                    Create New Group
                  </h1>
                  <p className="text-slate-400 text-sm">
                    Define a new role and assign its permission boundaries.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleCreateGroup} className="p-6 space-y-6">
              <div className="max-w-md space-y-1.5">
                <label className="text-sm font-medium text-slate-300">
                  Group Name *
                </label>
                <input
                  name="name"
                  type="text"
                  placeholder="e.g. Field Operators"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all"
                />
              </div>

              <div className="space-y-3 pt-2">
                <label className="text-sm font-medium text-slate-300 flex items-center justify-between">
                  <span>Assign Permissions *</span>
                  <span className="text-xs bg-blue-500/10 text-blue-400 px-2 py-1 rounded-full border border-blue-500/20">
                    {formData.lstOfPrms.length} Selected
                  </span>
                </label>
                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
                  {renderPermissionsTree(
                    formData.lstOfPrms,
                    handlePermissionToggle,
                    loading,
                  )}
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
                    <ShieldPlus size={16} />
                  )}
                  {loading ? "Creating..." : "Create Group"}
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* VIEW GROUPS TAB */
          <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden mt-2">
            <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/20 border-b border-slate-700/50 p-6 flex justify-between items-center">
              <div>
                <h1 className="text-xl font-bold text-white">System Groups</h1>
                <p className="text-slate-400 text-sm">
                  Manage existing roles and permission boundaries.
                </p>
              </div>
              <div className="text-slate-300 bg-slate-800/80 px-4 py-1.5 rounded-full border border-slate-700 flex gap-2">
                <span>Total:</span>
                <span className="text-white font-bold">
                  {groupsList.length}
                </span>
              </div>
            </div>

            <div className="p-6 overflow-x-auto">
              {fetchingGroups ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="animate-spin text-slate-500" size={32} />
                </div>
              ) : groupsList.length === 0 ? (
                <div className="text-center py-10 text-slate-500">
                  No groups found.
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-700/50 text-slate-400 text-sm">
                      <th className="pb-3 px-2 font-medium">Group Name</th>
                      <th className="pb-3 px-2 font-medium">
                        Permissions Count
                      </th>

                      <th className="pb-3 px-2 font-medium">Status</th>
                      <th className="pb-3 px-2 font-medium">Created By</th>
                      <th className="pb-3 px-2 font-medium text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupsList.map((group) => (
                      <tr
                        key={group._id}
                        className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="py-4 px-2 text-white font-medium uppercase tracking-wide text-sm">
                          {group.name}
                        </td>
                        <td className="py-4 px-2 text-slate-300 text-sm">
                          <span className="bg-blue-500/10 text-blue-400 px-2 py-1 rounded-full text-xs font-semibold border border-blue-500/20">
                            {group.lstOfPrms?.length || 0} perms
                          </span>
                        </td>
                        <td className="py-4 px-2">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium border ${group.status === "active" ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"}`}
                          >
                            {group.status || "active"}
                          </span>
                        </td>
                        <td className="py-4 px-2 text-slate-400 text-sm">
                          {group.createdBy?.fullname || "-"}
                        </td>
                        <td className="py-4 px-2 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleEditClick(group)}
                              className="p-2 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 hover:text-blue-300 rounded-lg transition-colors"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(group)}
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

export default Creategroup;
