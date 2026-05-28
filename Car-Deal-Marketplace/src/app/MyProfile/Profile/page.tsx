// "use client";

// import Image from "next/image";
// import { FiEdit2, FiCheck, FiX } from "react-icons/fi";
// import { useEffect, useState } from "react";
// import { updateDealerProfile } from "@/lib/api";
// import { useRouter } from "next/navigation";
// import { useAuth } from "@/components/AuthProvider";

// const Profile = () => {
//   const router = useRouter();
//   const { profile, loading: authLoading, setProfile } = useAuth();
//   const [dealerInfo, setDealerInfo] = useState<any | null>(null);
//   const [localLoading, setLocalLoading] = useState(true);

//   // Edit states
//   const [editingName, setEditingName] = useState(false);
//   const [editingPhone, setEditingPhone] = useState(false);
//   const [editingZip, setEditingZip] = useState(false);
//   const [editedName, setEditedName] = useState("");
//   const [editedPhone, setEditedPhone] = useState("");
//   const [editedZip, setEditedZip] = useState("");
//   const [saving, setSaving] = useState(false);

//   useEffect(() => {
//     if (authLoading) {
//       setLocalLoading(true);
//       return;
//     }

//     if (!profile) {
//       setLocalLoading(false);
//       try { router.push('/Auth/login'); } catch { }
//       return;
//     }

//     // Initialize local copy once from provider
//     if (!dealerInfo) {
//       setDealerInfo({
//         name: profile.name,
//         email: profile.email,
//         phone: profile.phone,
//         zip: profile.zip,
//         profileImage: profile.profileImage || null,
//         role: profile.role || 'BUYER',
//       });
//     }

//     setLocalLoading(false);
//   }, [authLoading, profile, router, dealerInfo]);

//   const handleEditName = () => {
//     setEditedName(dealerInfo?.name || '');
//     setEditingName(true);
//   };

//   const handleEditPhone = () => {
//     setEditedPhone(dealerInfo?.phone || "");
//     setEditingPhone(true);
//   };

//   const handleSaveName = async () => {
//     if (!editedName.trim()) {
//       alert("Name cannot be empty");
//       return;
//     }
//     try {
//       setSaving(true);
//       await updateDealerProfile({ name: editedName });
//       const updated = { ...(profile || dealerInfo), name: editedName };
//       if (setProfile) setProfile(updated);
//       setDealerInfo(updated);
//       setEditingName(false);
//     } catch (error) {
//       console.error("Failed to update name:", error);
//       alert("Failed to update name. Please try again.");
//     } finally {
//       setSaving(false);
//     }
//   };

//   const handleSavePhone = async () => {
//     try {
//       setSaving(true);
//       await updateDealerProfile({ phone: editedPhone });
//       const updated = { ...(profile || dealerInfo), phone: editedPhone };
//       if (setProfile) setProfile(updated);
//       setDealerInfo(updated);
//       setEditingPhone(false);
//     } catch (error) {
//       console.error("Failed to update phone:", error);
//       alert("Failed to update phone. Please try again.");
//     } finally {
//       setSaving(false);
//     }
//   };

//   const handleCancelName = () => {
//     setEditingName(false);
//     setEditedName("");
//   };

//   const handleCancelPhone = () => {
//     setEditingPhone(false);
//     setEditedPhone("");
//   };

//   const handleEditZip = () => {
//     setEditedZip(dealerInfo?.zip || "");
//     setEditingZip(true);
//   };

//   const handleSaveZip = async () => {
//     try {
//       setSaving(true);
//       await updateDealerProfile({ zip: editedZip });
//       const updated = { ...(profile || dealerInfo), zip: editedZip };
//       if (setProfile) setProfile(updated);
//       setDealerInfo(updated);
//       setEditingZip(false);
//     } catch (error) {
//       console.error("Failed to update zip:", error);
//       alert("Failed to update zip. Please try again.");
//     } finally {
//       setSaving(false);
//     }
//   };

//   const handleCancelZip = () => {
//     setEditingZip(false);
//     setEditedZip("");
//   };

//   if (localLoading) {
//     return <div className="p-6">Loading profile...</div>;
//   }

//   if (!dealerInfo) {
//     return <div className="p-6">Unable to load profile.</div>;
//   }

//   return (
//     <div className="w-full max-w-7xl mx-auto mb-10">
//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//         {/* Left Section - Read Only Display */}
//         <div className="lg:col-span-1">
//           <div className="p-6 rounded-xl bg-gradient-to-br from-purple-50 to-white shadow-lg border-2 border-[#7800B0] space-y-5 h-full">
//             <div className="flex items-center gap-3 mb-6">
//               <div className="w-12 h-12 rounded-full bg-[#7800B0] flex items-center justify-center text-white font-bold text-xl">
//                 {dealerInfo.name?.charAt(0).toUpperCase() || 'U'}
//               </div>
//               <h2 className="text-lg font-bold text-[#7800B0]">
//                 My Profile
//               </h2>
//             </div>

//             <div className="space-y-5">
//               {/* Name Display */}
//               <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
//                 <label className="block text-[#7800B0] text-xs font-semibold mb-2 uppercase tracking-wider">
//                   Full Name
//                 </label>
//                 <div className="text-gray-800 font-medium text-base">
//                   {dealerInfo.name}
//                 </div>
//               </div>

//               {/* Email Display */}
//               <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
//                 <label className="block text-[#7800B0] text-xs font-semibold mb-2 uppercase tracking-wider">
//                   Email Address
//                 </label>
//                 <div className="text-gray-800 font-medium text-sm break-all">
//                   {dealerInfo.email}
//                 </div>
//               </div>

//               {/* Phone Display */}
//               <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
//                 <label className="block text-[#7800B0] text-xs font-semibold mb-2 uppercase tracking-wider">
//                   Phone Number
//                 </label>
//                 <div className="text-gray-800 font-medium text-base">
//                   {dealerInfo.phone || '-'}
//                 </div>
//               </div>

//               {/* Zip Display */}
//               <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
//                 <label className="block text-[#7800B0] text-xs font-semibold mb-2 uppercase tracking-wider">
//                   Zip Code
//                 </label>
//                 <div className="text-gray-800 font-medium text-base">
//                   {dealerInfo.zip || '-'}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Right Section - Editable Fields */}
//         <div className="lg:col-span-2">
//           <div className="p-6 rounded-xl bg-white shadow-md space-y-6">
//             <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">
//               Edit Profile
//             </h2>

//             <div className="flex flex-col gap-5">
//               {/* Name */}
//               <div>
//                 <label className="block text-gray-800 font-medium text-sm mb-1.5">
//                   Name
//                 </label>
//                 <div className="relative">
//                   <input
//                     type="text"
//                     value={editingName ? editedName : dealerInfo.name}
//                     onChange={(e) => setEditedName(e.target.value)}
//                     readOnly={!editingName}
//                     disabled={saving}
//                     className={`w-full px-4 py-2.5 text-sm rounded-lg border ${editingName
//                       ? 'border-blue-500 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500'
//                       : 'border-gray-200 bg-gray-100 cursor-default'
//                       } text-gray-800 ${saving ? 'opacity-50' : ''}`}
//                   />
//                   {!editingName ? (
//                     <button
//                       onClick={handleEditName}
//                       className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-gray-200 rounded-md transition-colors"
//                       title="Edit name"
//                     >
//                       <FiEdit2 className="text-gray-600 w-4 h-4" />
//                     </button>
//                   ) : (
//                     <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
//                       <button
//                         onClick={handleSaveName}
//                         disabled={saving}
//                         className="p-1.5 hover:bg-green-100 rounded-md transition-colors disabled:opacity-50"
//                         title="Save"
//                       >
//                         <FiCheck className="text-green-600 w-4 h-4" />
//                       </button>
//                       <button
//                         onClick={handleCancelName}
//                         disabled={saving}
//                         className="p-1.5 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50"
//                         title="Cancel"
//                       >
//                         <FiX className="text-red-600 w-4 h-4" />
//                       </button>
//                     </div>
//                   )}
//                 </div>
//               </div>



//               {/* Email */}
//               <div>
//                 <label className="block text-gray-800 font-medium text-sm mb-1.5">
//                   Email
//                 </label>
//                 <input
//                   type="email"
//                   value={dealerInfo.email}
//                   readOnly
//                   className="w-full px-4 py-2.5 text-sm rounded-lg border border-gray-200 bg-gray-100 text-gray-800 cursor-default"
//                 />
//               </div>

//               {/* Phone */}
//               <div>
//                 <label className="block text-gray-800 font-medium text-sm mb-1.5">
//                   Phone Number
//                 </label>
//                 <div className="relative">
//                   <input
//                     type="tel"
//                     value={editingPhone ? editedPhone : (dealerInfo.phone || '')}
//                     onChange={(e) => setEditedPhone(e.target.value)}
//                     readOnly={!editingPhone}
//                     disabled={saving}
//                     className={`w-full px-4 py-2.5 text-sm rounded-lg border ${editingPhone
//                       ? 'border-blue-500 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500'
//                       : 'border-gray-200 bg-gray-100 cursor-default'
//                       } text-gray-800 ${saving ? 'opacity-50' : ''}`}
//                   />
//                   {!editingPhone ? (
//                     <button
//                       onClick={handleEditPhone}
//                       className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-gray-200 rounded-md transition-colors"
//                       title="Edit phone"
//                     >
//                       <FiEdit2 className="text-gray-600 w-4 h-4" />
//                     </button>
//                   ) : (
//                     <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
//                       <button
//                         onClick={handleSavePhone}
//                         disabled={saving}
//                         className="p-1.5 hover:bg-green-100 rounded-md transition-colors disabled:opacity-50"
//                         title="Save"
//                       >
//                         <FiCheck className="text-green-600 w-4 h-4" />
//                       </button>
//                       <button
//                         onClick={handleCancelPhone}
//                         disabled={saving}
//                         className="p-1.5 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50"
//                         title="Cancel"
//                       >
//                         <FiX className="text-red-600 w-4 h-4" />
//                       </button>
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* Zip */}
//               <div>
//                 <label className="block text-gray-800 font-medium text-sm mb-1.5">
//                   Zip Code
//                 </label>
//                 <div className="relative">
//                   <input
//                     type="text"
//                     value={editingZip ? editedZip : (dealerInfo.zip || '')}
//                     onChange={(e) => setEditedZip(e.target.value)}
//                     readOnly={!editingZip}
//                     disabled={saving}
//                     className={`w-full px-4 py-2.5 text-sm rounded-lg border ${editingZip
//                       ? 'border-blue-500 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500'
//                       : 'border-gray-200 bg-gray-100 cursor-default'
//                       } text-gray-800 ${saving ? 'opacity-50' : ''}`}
//                   />
//                   {!editingZip ? (
//                     <button
//                       onClick={handleEditZip}
//                       className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-gray-200 rounded-md transition-colors"
//                       title="Edit zip"
//                     >
//                       <FiEdit2 className="text-gray-600 w-4 h-4" />
//                     </button>
//                   ) : (
//                     <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
//                       <button
//                         onClick={handleSaveZip}
//                         disabled={saving}
//                         className="p-1.5 hover:bg-green-100 rounded-md transition-colors disabled:opacity-50"
//                         title="Save"
//                       >
//                         <FiCheck className="text-green-600 w-4 h-4" />
//                       </button>
//                       <button
//                         onClick={handleCancelZip}
//                         disabled={saving}
//                         className="p-1.5 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50"
//                         title="Cancel"
//                       >
//                         <FiX className="text-red-600 w-4 h-4" />
//                       </button>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Profile;


"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FiEdit2 } from "react-icons/fi";
import { useRouter } from "next/navigation";

import { updateDealerProfile } from "@/lib/api";
import { uploadToSupabase } from "@/lib/uploadToSupabase";
import { useAuth } from "@/components/AuthProvider";

type DealerInfo = {
  name: string;
  email: string;
  phone: string;
  zip: string;
  profileImage: string | null;
  role: string;
};

const emptyDealerInfo: DealerInfo = {
  name: "",
  email: "",
  phone: "",
  zip: "",
  profileImage: null,
  role: "BUYER",
};

const Profile = () => {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { profile, loading: authLoading, setProfile } = useAuth();
  const [dealerInfo, setDealerInfo] = useState<DealerInfo | null>(null);
  const [formData, setFormData] = useState<DealerInfo>(emptyDealerInfo);
  const [localLoading, setLocalLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadingField, setLoadingField] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) {
      setLocalLoading(true);
      return;
    }

    if (!profile) {
      setLocalLoading(false);
      try {
        router.push("/Auth/login");
      } catch { }
      return;
    }

    const normalizedProfile: DealerInfo = {
      name: profile.name || "",
      email: profile.email || "",
      phone: profile.phone || "",
      zip: profile.zip || "",
      profileImage: profile.profileImage || null,
      role: profile.role || "BUYER",
    };

    setDealerInfo(normalizedProfile);
    setFormData(normalizedProfile);
    setLocalLoading(false);
  }, [authLoading, profile, router]);

  const handleInputChange =
    (field: keyof DealerInfo) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setFormData((prev) => ({ ...prev, [field]: e.target.value }));
      setFieldError(null);
    };

  const handleCancel = () => {
    if (!dealerInfo) return;
    setFormData(dealerInfo);
    setFieldError(null);
  };

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoadingField("profileImage");
    try {
      const url = await uploadToSupabase(file);
      await updateDealerProfile({ profileImage: url });
      const updatedFormData = { ...formData, profileImage: url };
      setFormData(updatedFormData);
      setDealerInfo(updatedFormData);
      if (setProfile) {
        setProfile({ ...(profile || dealerInfo), profileImage: url });
      }
    } catch (err: any) {
      console.error("handleLogoChange error:", err);
      setFieldError(err?.message || "Image upload failed. Please try again.");
    } finally {
      setLoadingField(null);
    }
  };

  const handleSaveChanges = async () => {
    if (!formData.name.trim()) {
      setFieldError("Full name cannot be empty.");
      return;
    }

    try {
      setSaving(true);
      setFieldError(null);

      await updateDealerProfile({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        zip: formData.zip,
      });

      const updated = { ...(profile || dealerInfo), ...formData };
      if (setProfile) {
        setProfile(updated);
      }
      setDealerInfo(formData);
    } catch (error) {
      console.error("Failed to update profile:", error);
      setFieldError("Failed to save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (localLoading) {
    return <div className="p-6">Loading profile...</div>;
  }

  if (!dealerInfo) {
    return <div className="p-6">Unable to load profile.</div>;
  }

  const profileFields = [
    { label: "Full Name", key: "name" as const, placeholder: "David james" },
    {
      label: "Email",
      key: "email" as const,
      placeholder: "Davidjames@gmail.com",
    },
    {
      label: "Phone Number",
      key: "phone" as const,
      placeholder: "000-000-000-00",
    },
    { label: "Zip Code", key: "zip" as const, placeholder: "00000" },
  ];

  return (
    <div className="mb-12 flex min-h-[calc(100vh-220px)] w-full items-center">
      <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="rounded-[20px] border border-[#C887F7] bg-[#FCFAFF] px-[24px] py-[34px]">
          <div className="mb-10 flex items-center gap-4">
            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className="relative h-12 w-12 overflow-hidden rounded-full border border-[#C887F7] bg-[#EEE7F8] cursor-pointer hover:opacity-80 transition-opacity"
            >
              {formData.profileImage ? (
                <Image
                  src={formData.profileImage}
                  alt={formData.name || "Profile"}
                  fill
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-base font-semibold text-[#7800B0]">
                  {(formData.name || "D").charAt(0).toUpperCase()}
                </div>
              )}
              {loadingField === "profileImage" && (
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 text-white text-xs">
                  ⋯
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoChange}
              className="hidden"
            />
            <div className="text-[17px] font-medium text-[#7800B0]">
              Hello, {formData.name || "David"}
            </div>
          </div>

          <div className="space-y-5">
            {profileFields.map((field) => (
              <div key={field.key} className="space-y-2.5">
                <label className="block text-[14px] font-medium text-[#1F2430]">
                  {field.label}
                </label>
                <div className="flex h-[42px] items-center rounded-[7px] border border-[#DED8EA] bg-white px-4 text-[14px] text-[#9A9AA3]">
                  {formData[field.key] || field.placeholder}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[20px] border border-[#ECE8F3] bg-white px-[28px] py-[24px] shadow-[0_2px_10px_rgba(16,24,40,0.03)]">
          <h2 className="mb-5 text-[32px] font-semibold leading-none text-[#7800B0]">
            Edit Profile
          </h2>
          <div className="mb-5 h-px w-full bg-[#E7E1ED]" />

          <div className="space-y-4">
            {profileFields.map((field) => (
              <div key={field.key} className="space-y-2.5">
                <label className="block text-[14px] font-medium text-[#1F2430]">
                  {field.label}
                </label>
                <div className="flex h-[44px] items-center rounded-[7px] border border-[#DED8EA] bg-white px-4">
                  <input
                    type={field.key === "email" ? "email" : "text"}
                    value={formData[field.key] || ""}
                    onChange={handleInputChange(field.key)}
                    disabled={saving}
                    placeholder={field.placeholder}
                    className="w-full bg-transparent text-[14px] text-[#6E7382] placeholder:text-[#B1B3BD] outline-none disabled:opacity-70"
                  />
                  <FiEdit2 className="ml-3 h-[15px] w-[15px] shrink-0 text-[#0F172A]" />
                </div>
              </div>
            ))}
          </div>

          {fieldError ? (
            <div className="mt-4 text-sm text-red-600">{fieldError}</div>
          ) : null}

          <div className="mt-8 flex items-center gap-4">
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="flex h-[36px] min-w-[72px] items-center justify-center rounded-[6px] border border-[#BEB7CA] bg-white px-5 text-[13px] font-medium text-[#8D8B94] transition-colors hover:bg-[#F8F7FA] disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveChanges}
              disabled={saving}
              className="flex h-[36px] min-w-[118px] items-center justify-center rounded-[6px] bg-[#7800B0] px-5 text-[13px] font-medium text-white transition-colors hover:bg-[#68009A] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;