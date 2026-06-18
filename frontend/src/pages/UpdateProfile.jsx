import React, { useState, useEffect } from "react";
import axios from "axios";
import { UserPenIcon, Loader2, Upload, X, Check, ArrowLeft, User } from "lucide-react";
import { toast } from "sonner";
import { StatusCodes } from "http-status-codes";
import { useDispatch } from "react-redux";
import { setActiveComponent } from "@/Feature/Navigation/navSlice";

const GENDER_OPTIONS = ["Male", "Female"];

export default function UpdateProfile() {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [userId, setUserId] = useState(null);
  
  const [picturePreview, setPicturePreview] = useState(null);
  const [pictureFile, setPictureFile] = useState(null);

  const [formData, setFormData] = useState({
    fullname: "",
    email: "",
    phone: "",
    gender: "",
    position: "",
    isSuperAdmin: "",
    status: "",
    groupName: "",
  });

  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true);
      const token = sessionStorage.getItem("token");
      if (!token) return;

      let uId = "";
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        uId = payload?.user?.id || payload?.id || payload?._id;
        setUserId(uId);
      } catch (e) {
        console.error("Token parse error", e);
      }

      if (uId) {
        try {
          const res = await axios.get(
            `${import.meta.env.VITE_FRONTENDHOST}/user_api/user/${uId}`,
            {
              headers: {
                GET_USR_API: import.meta.env.VITE_GET_USR_API,
                Authorization: `Bearer ${token}`,
              },
            }
          );
          if (res.status === StatusCodes.OK && res.data) {
            setFormData({
              fullname: res.data.fullname || "",
              email: res.data.email || "",
              phone: res.data.phone || "",
              gender: res.data.gender || "",
              position: res.data.position || "",
              isSuperAdmin: res.data.isSuperAdmin || "no",
              status: res.data.status || "active",
              groupName: res.data.group?.name || "-",
            });
            if (res.data.picture) {
              const picUrl = res.data.picture;
              if (picUrl.startsWith("http") || picUrl.startsWith("data:")) {
                setPicturePreview(picUrl);
              } else {
                const baseUrl = import.meta.env.VITE_FRONTENDHOST.replace("/nfd_api", "");
                setPicturePreview(`${baseUrl}/${picUrl.startsWith("/") ? picUrl.slice(1) : picUrl}`);
              }
            }
          }
        } catch (err) {
          console.error("Error fetching user profile", err);
          toast.error("Failed to load your profile.");
        }
      }
      setLoading(false);
    };

    fetchUserData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!userId) return;

    setUpdating(true);
    try {
      const token = sessionStorage.getItem("token");
      const data = new FormData();
      data.append("fullname", formData.fullname.trim());
      data.append("email", formData.email.trim());
      data.append("phone", formData.phone.trim());
      data.append("gender", formData.gender);
      data.append("position", formData.position.trim());
      
      // We do not append isSuperAdmin, status, or group so the user cannot escalate privileges 
      // natively. (Though if they try they might hit authorization checks).

      if (pictureFile) {
        data.append("picture", pictureFile);
      }

      const res = await axios.put(
        `${import.meta.env.VITE_FRONTENDHOST}/user_api/update_user/${userId}`,
        data,
        {
          headers: {
            GET_UPDUSR_API: import.meta.env.VITE_GET_UPDUSR_API,
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.status === StatusCodes.OK) {
        toast.success("Profile updated successfully. Changes will reflect shortly.");
        // We could dispatch an event or force refresh, but a toast is enough for now.
      }
    } catch (error) {
      toast.error(
        error.response?.data?.Message_en || 
        error.response?.data?.message || 
        "Failed to update profile."
      );
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <Loader2 className="animate-spin text-blue-500" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex flex-col p-6">
      <div className="w-full max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6 bg-slate-900/80 backdrop-blur-md p-3 rounded-2xl border border-slate-700/50 shadow-lg">
          <button
            onClick={() => dispatch(setActiveComponent("Dashboard"))}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm px-4"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
        </div>

        <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden mt-6">
          <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/20 border-b border-slate-700/50 p-6 flex items-center gap-3">
            <div className="p-2 bg-blue-600/20 rounded-lg border border-blue-500/30">
              <UserPenIcon className="text-blue-400" size={22} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Update Profile</h1>
              <p className="text-slate-400 text-sm">Manage your personal account settings</p>
            </div>
          </div>

          <form onSubmit={handleUpdate} className="p-6 space-y-6">
            <div className="flex flex-col md:flex-row gap-8">
              
              {/* Picture Section */}
              <div className="flex flex-col items-center gap-4 md:w-1/3">
                <div className="w-32 h-32 rounded-full border-4 border-slate-700 bg-slate-800 overflow-hidden relative shadow-lg">
                  {picturePreview ? (
                    <img src={picturePreview} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-500 text-4xl font-bold bg-slate-800">
                      <User size={48} className="text-slate-500" />
                    </div>
                  )}
                </div>
                
                <div className="w-full space-y-2">
                  <label className="flex items-center justify-center gap-2 w-full bg-slate-800/60 border border-slate-600/50 hover:border-blue-500/40 hover:bg-slate-800 rounded-lg px-4 py-2 cursor-pointer transition-colors text-sm text-slate-300">
                    <Upload size={16} className="text-blue-400" />
                    <span>Upload New Photo</span>
                    <input type="file" accept="image/jpeg,image/jpg,image/png" onChange={handlePictureChange} className="hidden" />
                  </label>
                  {picturePreview && (
                    <button type="button" onClick={removePicture} className="w-full flex items-center justify-center gap-2 text-red-400 hover:bg-red-500/10 hover:border-red-500/30 border border-transparent rounded-lg px-4 py-2 transition-colors text-sm">
                      <X size={16} /> Remove Photo
                    </button>
                  )}
                </div>
              </div>

              {/* Form Fields Section */}
              <div className="flex-1 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-300">Full Name *</label>
                    <input
                      name="fullname"
                      type="text"
                      required
                      value={formData.fullname}
                      onChange={handleChange}
                      className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white text-sm focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-300">Email *</label>
                    <input
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white text-sm focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-300">Phone *</label>
                    <input
                      name="phone"
                      type="text"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white text-sm focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-300">Gender *</label>
                    <select
                      name="gender"
                      required
                      value={formData.gender}
                      onChange={handleChange}
                      className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white text-sm focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all appearance-none"
                    >
                      <option value="" className="bg-slate-800">Select gender</option>
                      {GENDER_OPTIONS.map((g) => (
                        <option key={g} value={g} className="bg-slate-800">{g}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">Position *</label>
                  <input
                    name="position"
                    type="text"
                    required
                    value={formData.position}
                    onChange={handleChange}
                    className="w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-2.5 text-white text-sm focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all"
                  />
                </div>

                {/* Read Only System Info */}
                <div className="pt-4 mt-4 border-t border-slate-700/50">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">System Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <span className="block text-xs text-slate-400 mb-1">Status</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border inline-block ${
                        formData.status === "active" ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"
                      }`}>
                        {formData.status.toUpperCase() || "ACTIVE"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-400 mb-1">Role</span>
                      <span className="text-sm font-medium text-slate-300">
                        {formData.isSuperAdmin === "yes" ? "Super Admin" : "Regular User"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-400 mb-1">Group</span>
                      <span className="text-sm font-medium text-slate-300">{formData.groupName}</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-700/50">
              <button
                type="submit"
                disabled={updating}
                className="w-full md:w-auto px-8 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-60 flex items-center justify-center gap-2 font-medium"
              >
                {updating ? <Loader2 className="animate-spin" size={16} /> : <Check size={16} />}
                {updating ? "Saving Changes..." : "Save Profile"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
