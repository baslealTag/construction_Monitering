import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, UserPlus, ArrowLeft, Upload, X, Users, Edit2, Trash2, Check, Loader2, User } from "lucide-react";
import { toast } from "sonner";
import { StatusCodes } from "http-status-codes";

const GENDER_OPTIONS = ["Male", "Female"];

const RegisterUsr = () => {
  const navigate = useNavigate();

  // Tabs: 'create' | 'view'
  const [activeTab, setActiveTab] = useState("create");

  // Create Form State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [picturePreview, setPicturePreview] = useState(null);
  const [pictureFile, setPictureFile] = useState(null);
  const [formData, setFormData] = useState({
    fullname: "",
    email: "",
    password: "",
    phone: "",
    gender: "",
    isSuperAdmin: "",
    position: "",
    group: "",
  });

  // View/Edit State
  const [usersList, setUsersList] = useState([]);
  const [fetchingUsers, setFetchingUsers] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [updating, setUpdating] = useState(false);

  const [groupsList, setGroupsList] = useState([]);
  const [loadingGroups, setLoadingGroups] = useState(false);

  const fetchGroups = async () => {
    setLoadingGroups(true);
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        `${import.meta.env.VITE_FRONTENDHOST}/group_api/all_no_prm`,
        {
          headers: {
            GET_GALLGROUPS_API: import.meta.env.VITE_GET_GALLGROUPS_API || import.meta.env.VITE_GET_CRGROUP_API,
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (res.status === StatusCodes.OK) {
        setGroupsList(Array.isArray(res.data) ? res.data : res.data.groups || []);
      }
    } catch (err) {
      console.error("Error fetching groups:", err);
      toast.error("Failed to fetch groups.");
    } finally {
      setLoadingGroups(false);
    }
  };

  const fetchUsers = async () => {
    setFetchingUsers(true);
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        `${import.meta.env.VITE_FRONTENDHOST}/user_api/all_users_no_prm`,
        {
          headers: {
            GET_ALLUSRS_API: import.meta.env.VITE_GET_ALLUSRS_API,
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (res.status === StatusCodes.OK) {
        setUsersList(Array.isArray(res.data) ? res.data : res.data.users || []);
      }
    } catch (err) {
      console.error("Error fetching users:", err);
      toast.error("Failed to fetch users.");
    } finally {
      setFetchingUsers(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  useEffect(() => {
    if (activeTab === "view") {
      fetchUsers();
    }
  }, [activeTab]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError(null);
  };

  const handlePictureChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPictureFile(file);
    setPicturePreview(URL.createObjectURL(file));
  };

  const removePicture = () => {
    setPictureFile(null);
    setPicturePreview(null);
  };

  const validate = () => {
    if (!formData.fullname.trim()) return "Full name is required.";
    if (!formData.email.trim()) return "Email is required.";
    if (!formData.password) return "Password is required.";
    if (formData.password.length < 8) return "Password must be at least 8 characters.";
    if (!formData.phone.trim()) return "Phone number is required.";
    if (!formData.gender) return "Gender is required.";
    if (!formData.isSuperAdmin) return "Super Admin status is required.";
    if (!formData.position.trim()) return "Position is required.";
    if (formData.isSuperAdmin === "no" && !formData.group.trim())
      return "Group is required for non-super-admin users.";
    return null;
  };

  const handleRegisterUser = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const token = sessionStorage.getItem("token");
      const data = new FormData();
      data.append("fullname", formData.fullname.trim());
      data.append("email", formData.email.trim());
      data.append("password", formData.password);
      data.append("phone", formData.phone.trim());
      data.append("gender", formData.gender);
      data.append("isSuperAdmin", formData.isSuperAdmin);
      data.append("position", formData.position.trim());
      if (formData.isSuperAdmin === "no" && formData.group.trim()) {
        data.append("group", formData.group.trim());
      }
      if (pictureFile) {
        data.append("picture", pictureFile);
      }

      const res = await axios.post(
        `${import.meta.env.VITE_FRONTENDHOST}/user_api/create_user`,
        data,
        {
          headers: {
            get_cruser_api: import.meta.env.VITE_GET_CRUSER_API,
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const msg = res?.data?.Message_en || res?.data?.message || "User registered successfully!";
      toast.success(msg);

      setFormData({
        fullname: "",
        email: "",
        password: "",
        phone: "",
        gender: "",
        isSuperAdmin: "",
        position: "",
        group: "",
      });
      setPictureFile(null);
      setPicturePreview(null);
      setActiveTab("view");
    } catch (err) {
      const message =
        err?.response?.data?.Message_en || err?.response?.data?.message || "Failed to register user.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (user) => {
    setEditingUser(user);
    setEditFormData({
      fullname: user.fullname || "",
      email: user.email || "",
      phone: user.phone || "",
      gender: user.gender || "",
      position: user.position || "",
      status: user.status || "active",
      isSuperAdmin: user.isSuperAdmin || "no",
      group: user.group?._id || user.group || "",
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.put(
        `${import.meta.env.VITE_FRONTENDHOST}/user_api/update_user/${editingUser._id}`,
        editFormData,
        {
          headers: {
            GET_UPDUSR_API: import.meta.env.VITE_GET_UPDUSR_API,
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (res.status === StatusCodes.OK) {
        toast.success("User updated successfully.");
        setEditingUser(null);
        fetchUsers();
      }
    } catch (error) {
      toast.error(error.response?.data?.Message_en || error.response?.data?.message || "Failed to update user.");
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteClick = (user) => {
    toast(`Please note: Hard deletion might not be supported on the backend.`, {
      action: {
        label: "Acknowledge",
        onClick: () => {
          toast.info("If you want to remove access, edit the user and set their status to Inactive.");
        }
      },
      cancel: { label: "Dismiss" }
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
              onClick={() => { setActiveTab("create"); setEditingUser(null); }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "create" && !editingUser
                  ? "bg-blue-600 text-white shadow-lg"
                  : "text-slate-400 hover:text-white hover:bg-slate-700/50"
              }`}
            >
              <UserPlus size={16} /> Create User
            </button>
            <button
              onClick={() => { setActiveTab("view"); setEditingUser(null); }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "view" || editingUser
                  ? "bg-blue-600 text-white shadow-lg"
                  : "text-slate-400 hover:text-white hover:bg-slate-700/50"
              }`}
            >
              <Users size={16} /> View Users
            </button>
          </div>
        </div>

        {/* Edit User View */}
        {editingUser ? (
          <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden mt-6">
            <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/20 border-b border-slate-700/50 p-6 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-600/20 rounded-lg border border-blue-500/30">
                  <Edit2 className="text-blue-400" size={22} />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">Edit User</h1>
                  <p className="text-slate-400 text-sm">Update details for {editingUser.fullname}</p>
                </div>
              </div>
              <button onClick={() => setEditingUser(null)} className="text-slate-400 hover:text-white">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleUpdateUser} className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">Full Name</label>
                  <input
                    name="fullname"
                    value={editFormData.fullname}
                    onChange={handleEditChange}
                    className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">Email</label>
                  <input
                    name="email"
                    value={editFormData.email}
                    onChange={handleEditChange}
                    className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">Phone</label>
                  <input
                    name="phone"
                    value={editFormData.phone}
                    onChange={handleEditChange}
                    className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">Position</label>
                  <input
                    name="position"
                    value={editFormData.position}
                    onChange={handleEditChange}
                    className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">Super Admin</label>
                  <select
                    name="isSuperAdmin"
                    value={editFormData.isSuperAdmin}
                    onChange={handleEditChange}
                    className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white"
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">Status</label>
                  <select
                    name="status"
                    value={editFormData.status}
                    onChange={handleEditChange}
                    className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                {editFormData.isSuperAdmin === "no" && (
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-300">Group *</label>
                    <select
                      name="group"
                      value={editFormData.group}
                      onChange={handleEditChange}
                      className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white appearance-none"
                    >
                      <option value="" className="bg-slate-800">Select Group</option>
                      {loadingGroups ? (
                        <option disabled className="bg-slate-800">Loading groups...</option>
                      ) : (
                        groupsList.map(g => (
                          <option key={g._id} value={g._id} className="bg-slate-800">{g.name}</option>
                        ))
                      )}
                    </select>
                  </div>
                )}
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="flex-1 py-2.5 rounded-lg border border-slate-600/50 text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="flex-1 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {updating ? <Loader2 className="animate-spin" size={16} /> : <Check size={16} />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        ) : activeTab === "create" ? (
          /* CREATE USER FORM */
          <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/20 border-b border-slate-700/50 p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-600/20 rounded-lg border border-blue-500/30">
                  <UserPlus className="text-blue-400" size={22} />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">Register New User</h1>
                  <p className="text-slate-400 text-sm">Fill in the details to create a new system account</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleRegisterUser} className="p-6 space-y-5">
              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg px-4 py-3 text-sm">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">Full Name *</label>
                  <input name="fullname" type="text" value={formData.fullname} onChange={handleChange} className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">Email *</label>
                  <input name="email" type="email" value={formData.email} onChange={handleChange} className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">Password *</label>
                  <div className="relative">
                    <input name="password" type={showPassword ? "text" : "password"} value={formData.password} onChange={handleChange} className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 pr-10 text-white placeholder-slate-500 text-sm focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all" />
                    <button type="button" onClick={() => setShowPassword((p) => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">Phone *</label>
                  <input name="phone" type="text" value={formData.phone} onChange={handleChange} className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">Gender *</label>
                  <select name="gender" value={formData.gender} onChange={handleChange} className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white text-sm focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all">
                    <option value="" className="bg-slate-800">Select gender</option>
                    {GENDER_OPTIONS.map((g) => <option key={g} value={g} className="bg-slate-800">{g}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">Position *</label>
                  <input name="position" type="text" value={formData.position} onChange={handleChange} className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">Super Admin *</label>
                  <select name="isSuperAdmin" value={formData.isSuperAdmin} onChange={handleChange} className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white text-sm focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all">
                    <option value="" className="bg-slate-800">Select role</option>
                    <option value="yes" className="bg-slate-800">Yes – Super Admin</option>
                    <option value="no" className="bg-slate-800">No – Regular User</option>
                  </select>
                </div>
                {formData.isSuperAdmin === "no" && (
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-300">Group *</label>
                    <select name="group" value={formData.group} onChange={handleChange} className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white text-sm focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all appearance-none">
                      <option value="" className="bg-slate-800">Select Group</option>
                      {loadingGroups ? (
                        <option disabled className="bg-slate-800">Loading groups...</option>
                      ) : (
                        groupsList.map(g => (
                          <option key={g._id} value={g._id} className="bg-slate-800">{g.name}</option>
                        ))
                      )}
                    </select>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-300">Profile Picture (Optional)</label>
                {picturePreview ? (
                  <div className="flex items-center gap-4">
                    <img src={picturePreview} alt="Preview" className="w-16 h-16 rounded-full object-cover border-2 border-blue-500/40" />
                    <button type="button" onClick={removePicture} className="text-red-400 hover:text-red-300 text-sm flex gap-1"><X size={14} /> Remove</button>
                  </div>
                ) : (
                  <label className="flex items-center gap-3 w-full bg-slate-800/60 border border-dashed border-slate-600/50 rounded-lg px-4 py-3 cursor-pointer hover:border-blue-500/40 transition-colors">
                    <Upload size={16} className="text-slate-400" />
                    <span className="text-slate-500 text-sm">Click to upload (.jpg, .png)</span>
                    <input type="file" accept="image/jpeg,image/jpg,image/png" onChange={handlePictureChange} className="hidden" />
                  </label>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => navigate("/dashboard")} className="flex-1 py-2.5 rounded-lg border border-slate-600/50 text-slate-300 hover:bg-slate-800 transition-colors">Cancel</button>
                <button type="submit" disabled={loading} className="flex-1 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-60 flex items-center justify-center gap-2">
                  {loading ? <Loader2 className="animate-spin" size={16} /> : <UserPlus size={16} />}
                  {loading ? "Registering..." : "Register User"}
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* VIEW USERS TAB */
          <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden mt-2">
            <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/20 border-b border-slate-700/50 p-6 flex justify-between items-center">
              <div>
                <h1 className="text-xl font-bold text-white">System Users</h1>
                <p className="text-slate-400 text-sm">Manage existing users in the system.</p>
              </div>
              <div className="text-slate-300 bg-slate-800/80 px-4 py-1.5 rounded-full border border-slate-700">
                Total: <span className="text-white font-bold">{usersList.length}</span>
              </div>
            </div>
            
            <div className="p-6 overflow-x-auto">
              {fetchingUsers ? (
                <div className="flex justify-center py-10"><Loader2 className="animate-spin text-slate-500" size={32} /></div>
              ) : usersList.length === 0 ? (
                <div className="text-center py-10 text-slate-500">No users found.</div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-700/50 text-slate-400 text-sm">
                      <th className="pb-3 px-2 font-medium">Name</th>
                      <th className="pb-3 px-2 font-medium">Email</th>
                      <th className="pb-3 px-2 font-medium">Position</th>
                      <th className="pb-3 px-2 font-medium">Status</th>
                      <th className="pb-3 px-2 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map((user) => {
                      const picUrl = user.picture ? (user.picture.startsWith("http") || user.picture.startsWith("data:") ? user.picture : `${import.meta.env.VITE_FRONTENDHOST.replace("/nfd_api", "")}/${user.picture.startsWith("/") ? user.picture.slice(1) : user.picture}`) : null;
                      return (
                      <tr key={user._id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                        <td className="py-4 px-2 text-white font-medium flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-600 flex items-center justify-center overflow-hidden shrink-0">
                            {picUrl ? (
                              <img src={picUrl} alt={user.fullname} className="w-full h-full object-cover" />
                            ) : (
                              <User className="size-4 text-slate-400" />
                            )}
                          </div>
                          {user.fullname}
                        </td>
                        <td className="py-4 px-2 text-slate-300 text-sm">{user.email}</td>
                        <td className="py-4 px-2 text-slate-300 text-sm">{user.position}</td>
                        <td className="py-4 px-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${user.status === 'active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                            {user.status || 'active'}
                          </span>
                        </td>
                        <td className="py-4 px-2 text-right">
                          <div className="flex justify-end gap-2">
                            <button onClick={() => handleEditClick(user)} className="p-2 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 hover:text-blue-300 rounded-lg transition-colors">
                              <Edit2 size={16} />
                            </button>
                            <button onClick={() => handleDeleteClick(user)} className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 rounded-lg transition-colors">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                      );
                    })}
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

export default RegisterUsr;
