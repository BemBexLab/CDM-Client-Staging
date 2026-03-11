"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FiEdit2, FiCheck, FiX } from "react-icons/fi";
import { getDealerProfile, updateDealerProfile } from "@/lib/api";
import { uploadToSupabase } from "@/lib/uploadToSupabase";

const Profile = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dealerInfo, setDealerInfo] = useState<any | null>(null);
  const [localLoading, setLocalLoading] = useState(true);

  // Edit states
  const [editingName, setEditingName] = useState(false);
  const [editingPhone, setEditingPhone] = useState(false);
  const [editingZip, setEditingZip] = useState(false);
  const [editedName, setEditedName] = useState("");
  const [editedPhone, setEditedPhone] = useState("");
  const [editedZip, setEditedZip] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadingField, setLoadingField] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      setLocalLoading(true);
      try {
        const profile = await getDealerProfile();
        setDealerInfo({
          name: profile.name || "",
          email: profile.email || "",
          phone: profile.phone || "",
          zip: profile.zip || "",
          profileImage: profile.profileImage || "",
          role: profile.role || "BUYER",
        });
      } catch (err) {
        console.error("Profile load error:", err);
      } finally {
        setLocalLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleEditName = () => {
    setEditedName(dealerInfo?.name || "");
    setEditingName(true);
    setFieldError(null);
  };

  const handleSaveName = async () => {
    if (!editedName.trim()) {
      setFieldError("Name cannot be empty");
      return;
    }
    try {
      setSaving(true);
      await updateDealerProfile({ name: editedName });
      setDealerInfo((prev: any) => ({ ...(prev || {}), name: editedName }));
      setEditingName(false);
    } catch (error) {
      console.error("Failed to update name:", error);
      setFieldError("Failed to update name. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelName = () => {
    setEditingName(false);
    setEditedName("");
    setFieldError(null);
  };

  const handleEditPhone = () => {
    setEditedPhone(dealerInfo?.phone || "");
    setEditingPhone(true);
    setFieldError(null);
  };

  const handleSavePhone = async () => {
    try {
      setSaving(true);
      await updateDealerProfile({ phone: editedPhone });
      setDealerInfo((prev: any) => ({ ...(prev || {}), phone: editedPhone }));
      setEditingPhone(false);
    } catch (error) {
      console.error("Failed to update phone:", error);
      setFieldError("Failed to update phone. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelPhone = () => {
    setEditingPhone(false);
    setEditedPhone("");
    setFieldError(null);
  };

  const handleEditZip = () => {
    setEditedZip(dealerInfo?.zip || "");
    setEditingZip(true);
    setFieldError(null);
  };

  const handleSaveZip = async () => {
    try {
      setSaving(true);
      await updateDealerProfile({ zip: editedZip });
      setDealerInfo((prev: any) => ({ ...(prev || {}), zip: editedZip }));
      setEditingZip(false);
    } catch (error) {
      console.error("Failed to update zip:", error);
      setFieldError("Failed to update zip. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelZip = () => {
    setEditingZip(false);
    setEditedZip("");
    setFieldError(null);
  };

  // Image upload
  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoadingField("profileImage");
    try {
      const url = await uploadToSupabase(file);
      await updateDealerProfile({ profileImage: url });
      setDealerInfo((prev: any) => ({ ...(prev || {}), profileImage: url }));
    } catch (err: any) {
      console.error('handleLogoChange error:', err);
      setFieldError(err?.message || 'Image upload failed. Please try again.');
    } finally {
      setLoadingField(null);
    }
  };

  if (localLoading) {
    return <div className="p-6">Loading profile...</div>;
  }

  if (!dealerInfo) {
    return <div className="p-6">Unable to load profile.</div>;
  }

  return (
    <div className="w-full max-w-7xl mx-auto mb-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Section - Read Only Display */}
        <div className="lg:col-span-1">
          <div className="p-6 rounded-xl bg-gradient-to-br from-purple-50 to-white shadow-lg border-2 border-[#7800B0] space-y-5 h-full">
            <div className="flex items-center gap-3 mb-6">
              <div className="relative w-16 h-16 rounded-full overflow-hidden bg-[#7800B0] flex items-center justify-center text-white font-bold text-2xl">
                {dealerInfo.profileImage ? (
                  <Image src={dealerInfo.profileImage} alt="Profile" fill className="object-cover" />
                ) : (
                  <span>{dealerInfo.name?.charAt(0).toUpperCase() || 'U'}</span>
                )}
                {/* <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className="absolute bottom-0 right-0 transform translate-x-1/4 translate-y-1/4 w-7 h-7 rounded-full bg-white shadow-sm border border-gray-200 flex items-center justify-center cursor-pointer"
                  aria-label="Upload profile image"
                >
                  {loadingField === "profileImage" ? (
                    <span className="text-xs text-gray-600">⋯</span>
                  ) : (
                    <FiEdit2 className="text-[#7800B0]" />
                  )}
                </div> */}
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
              </div>
              <h2 className="text-lg font-bold text-[#7800B0]">My Profile</h2>
            </div>

            <div className="space-y-5">
              {/* Name Display */}
              <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
                <label className="block text-[#7800B0] text-xs font-semibold mb-2 uppercase tracking-wider">Full Name</label>
                <div className="text-gray-800 font-medium text-base">{dealerInfo.name}</div>
              </div>

              {/* Email Display */}
              <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
                <label className="block text-[#7800B0] text-xs font-semibold mb-2 uppercase tracking-wider">Email Address</label>
                <div className="text-gray-800 font-medium text-sm break-all">{dealerInfo.email}</div>
              </div>

              {/* Phone Display */}
              <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
                <label className="block text-[#7800B0] text-xs font-semibold mb-2 uppercase tracking-wider">Phone Number</label>
                <div className="text-gray-800 font-medium text-base">{dealerInfo.phone || '-'}</div>
              </div>

              {/* Zip Display */}
              <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
                <label className="block text-[#7800B0] text-xs font-semibold mb-2 uppercase tracking-wider">Zip Code</label>
                <div className="text-gray-800 font-medium text-base">{dealerInfo.zip || '-'}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section - Editable Fields */}
        <div className="lg:col-span-2">
          <div className="p-6 rounded-xl bg-white shadow-md space-y-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">Edit Profile</h2>

            <div className="flex flex-col gap-5">
              {/* Name */}
              <div>
                <label className="block text-gray-800 font-medium text-sm mb-1.5">Name</label>
                <div className="relative">
                  <input
                    type="text"
                    value={editingName ? editedName : dealerInfo.name}
                    onChange={(e) => setEditedName(e.target.value)}
                    readOnly={!editingName}
                    disabled={saving}
                    className={`w-full px-4 py-2.5 text-sm rounded-lg border ${editingName
                      ? 'border-blue-500 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                      : 'border-gray-200 bg-gray-100 cursor-default'
                      } text-gray-800 ${saving ? 'opacity-50' : ''}`}
                  />
                  {!editingName ? (
                    <button onClick={handleEditName} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-gray-200 rounded-md transition-colors" title="Edit name">
                      <FiEdit2 className="text-gray-600 w-4 h-4" />
                    </button>
                  ) : (
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                      <button onClick={handleSaveName} disabled={saving} className="p-1.5 hover:bg-green-100 rounded-md transition-colors disabled:opacity-50" title="Save"><FiCheck className="text-green-600 w-4 h-4" /></button>
                      <button onClick={handleCancelName} disabled={saving} className="p-1.5 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50" title="Cancel"><FiX className="text-red-600 w-4 h-4" /></button>
                    </div>
                  )}
                </div>
              </div>


              {/* Email */}
              <div>
                <label className="block text-gray-800 font-medium text-sm mb-1.5">Email</label>
                <input type="email" value={dealerInfo.email} readOnly className="w-full px-4 py-2.5 text-sm rounded-lg border border-gray-200 bg-gray-100 text-gray-800 cursor-default" />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-gray-800 font-medium text-sm mb-1.5">Phone Number</label>
                <div className="relative">
                  <input
                    type="tel"
                    value={editingPhone ? editedPhone : (dealerInfo.phone || '')}
                    onChange={(e) => setEditedPhone(e.target.value)}
                    readOnly={!editingPhone}
                    disabled={saving}
                    className={`w-full px-4 py-2.5 text-sm rounded-lg border ${editingPhone
                      ? 'border-blue-500 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                      : 'border-gray-200 bg-gray-100 cursor-default'
                      } text-gray-800 ${saving ? 'opacity-50' : ''}`}
                  />
                  {!editingPhone ? (
                    <button onClick={handleEditPhone} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-gray-200 rounded-md transition-colors" title="Edit phone">
                      <FiEdit2 className="text-gray-600 w-4 h-4" />
                    </button>
                  ) : (
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                      <button onClick={handleSavePhone} disabled={saving} className="p-1.5 hover:bg-green-100 rounded-md transition-colors disabled:opacity-50" title="Save"><FiCheck className="text-green-600 w-4 h-4" /></button>
                      <button onClick={handleCancelPhone} disabled={saving} className="p-1.5 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50" title="Cancel"><FiX className="text-red-600 w-4 h-4" /></button>
                    </div>
                  )}
                </div>
              </div>

              {/* Zip */}
              <div>
                <label className="block text-gray-800 font-medium text-sm mb-1.5">Zip Code</label>
                <div className="relative">
                  <input
                    type="text"
                    value={editingZip ? editedZip : (dealerInfo.zip || '')}
                    onChange={(e) => setEditedZip(e.target.value)}
                    readOnly={!editingZip}
                    disabled={saving}
                    className={`w-full px-4 py-2.5 text-sm rounded-lg border ${editingZip
                      ? 'border-blue-500 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                      : 'border-gray-200 bg-gray-100 cursor-default'
                      } text-gray-800 ${saving ? 'opacity-50' : ''}`}
                  />
                  {!editingZip ? (
                    <button onClick={handleEditZip} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-gray-200 rounded-md transition-colors" title="Edit zip">
                      <FiEdit2 className="text-gray-600 w-4 h-4" />
                    </button>
                  ) : (
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                      <button onClick={handleSaveZip} disabled={saving} className="p-1.5 hover:bg-green-100 rounded-md transition-colors disabled:opacity-50" title="Save"><FiCheck className="text-green-600 w-4 h-4" /></button>
                      <button onClick={handleCancelZip} disabled={saving} className="p-1.5 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50" title="Cancel"><FiX className="text-red-600 w-4 h-4" /></button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;