"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FiEdit2 } from "react-icons/fi";
import { getDealerProfile, updateDealerProfile } from "@/lib/api";
import { uploadToSupabase } from "@/lib/uploadToSupabase";

const Profile = () => {
  // const { data: session } = useSession();
  const [dealerInfo, setDealerInfo] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    zip: "",
    leadEmail: "",
    profileImage: "",
  });
  const [isEditing, setIsEditing] = useState({
    name: false,
    email: false,
    phone: false,
    address: false,
    zip: false,
    leadEmail: false,
    profileImage: false,
  });
  const [loadingField, setLoadingField] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null); // ← Error for name/phone
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load profile on mount
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await getDealerProfile();
        setDealerInfo({
          name: profile.name || "",
          email: profile.email || "",
          phone: profile.phone || "",
          address: profile.address || "",
          zip: profile.zip || "",
          leadEmail: profile.leadEmail || profile.lead_email || "",
          profileImage: profile.profileImage || "",
        });
      } catch (error) {
        console.error("Profile load error:", error);
      }
    };

    loadProfile();
  }, []);  // Save field (name or phone)
  const handleSave = async (field: "name" | "phone" | "profileImage" | "address" | "zip" | "leadEmail") => {
    setLoadingField(field);
    setFieldError(null); // Clear previous error

    try {
      if (field === "profileImage") return;

      await updateDealerProfile({ [field]: dealerInfo[field] });

      // Refresh profile
      const profile = await getDealerProfile();
      setDealerInfo({
        name: profile.name || "",
        email: profile.email || "",
        phone: profile.phone || "",
        address: profile.address || "",
        zip: profile.zip || "",
        leadEmail: profile.leadEmail || profile.lead_email || "",
        profileImage: profile.profileImage || "",
      });

      setIsEditing((prev) => ({ ...prev, [field]: false }));
    } catch (e: any) {
      const msg = e.message || "Update failed. Please try again.";
      setFieldError(msg);
    } finally {
      setLoadingField(null);
    }
  };

  // Remove address (clear it)
  const handleRemoveAddress = async () => {
    if (!confirm('Remove your address? This cannot be undone.')) return;
    setLoadingField('address');
    setFieldError(null);
    try {
      await updateDealerProfile({ address: '' });
      const profile = await getDealerProfile();
      setDealerInfo({
        name: profile.name || "",
        email: profile.email || "",
        phone: profile.phone || "",
        address: profile.address || "",
        zip: profile.zip || "",
        leadEmail: profile.leadEmail || profile.lead_email || "",
        profileImage: profile.profileImage || "",
      });
      setIsEditing((prev) => ({ ...prev, address: false }));
    } catch (e: any) {
      setFieldError(e?.message || 'Failed to remove address');
    } finally {
      setLoadingField(null);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setDealerInfo((prev) => ({ ...prev, [name]: value }));
    if (name === 'name') setFieldError(null); // Clear error while typing
  };

  const toggleEdit = (field: "name" | "phone" | "profileImage" | "address" | "zip" | "leadEmail") => {
    setIsEditing((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  // Upload image to Cloudinary then save URL via backend
  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoadingField("profileImage");
    try {
      const url = await uploadToSupabase(file);
      await updateDealerProfile({ profileImage: url });
      const profile = await getDealerProfile();
      setDealerInfo({
        name: profile.name || "",
        email: profile.email || "",
        phone: profile.phone || "",
        address: profile.address || "",
        zip: profile.zip || "",
        leadEmail: profile.leadEmail || profile.lead_email || "",
        profileImage: profile.profileImage || "",
      });
    } catch (err: any) {
      console.error('handleLogoChange error:', err);
      setFieldError(err?.message || 'Image upload failed. Please try again.');
    } finally {
      setLoadingField(null);
    }
  };

  if (!dealerInfo.email) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 rounded-xl bg-white border border-gray-200 space-y-6 w-full max-w-3xl mb-10">
      {/* Profile Picture */}
      {/* <div className="flex flex-col items-start">
        <span className="text-gray-800 font-medium text-sm mb-3">Profile Picture</span>
        <div className="relative w-36 h-36 rounded-lg border-2 border-dashed border-gray-300 overflow-hidden bg-gray-50 flex items-center justify-center">
          <Image
            src={
              dealerInfo.profileImage ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(dealerInfo.name || 'D')}`
            }
            alt="Dealership Logo"
            fill
            className="object-contain p-1"
          />
          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className="absolute bottom-2 right-2 flex items-center justify-center w-7 h-7 rounded-full bg-white shadow-sm border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors z-10"
            aria-label="Upload profile image"
          >
            {loadingField === "profileImage" ? (
              <span className="text-xs text-gray-600">⋯</span>
            ) : (
              <FiEdit2 className="text-[#7800B0]" />
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleLogoChange}
            className="hidden"
            aria-hidden
          />
        </div>
      </div> */}

      {/* Name / Phone / Email / Address / Zip */}
      <div className="flex flex-col w-full max-w-sm gap-5">
        {/* Name */}
        <div className="relative">
          <label htmlFor="dealer-name" className="block text-gray-800 font-medium text-sm mb-1.5">
            Name
          </label>
          <div className="relative">
            <input
              id="dealer-name"
              type="text"
              name="name"
              value={dealerInfo.name}
              onChange={handleInputChange}
              readOnly={!isEditing.name}
              className={`w-full px-4 py-2.5 text-sm rounded-lg border ${isEditing.name
                ? 'border-gray-300 bg-white focus:ring-2 focus:ring-[#7800B0]/10 focus:border-[#7800B0]'
                : 'border-transparent bg-gray-100 cursor-default'
                } text-gray-800 transition-colors`}
              placeholder="e.g. Al-Madina Motors"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {isEditing.name ? (
                <button
                  type="button"
                  onClick={() => handleSave("name")}
                  className="text-xs font-medium text-[#7800B0] hover:text-[#5a0088]"
                >
                  {loadingField === "name" ? "Saving..." : "Save"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => toggleEdit("name")}
                  className="text-[#7800B0]"
                >
                  <FiEdit2 className="text-base" />
                </button>
              )}
            </div>
          </div>
          {fieldError && (
            <p className="mt-1.5 text-xs text-red-600 font-medium bg-red-50 px-2 py-1 rounded-md">
              {fieldError}
            </p>
          )}
        </div>

        {/* Phone */}
        <div className="relative">
          <label htmlFor="dealer-phone" className="block text-gray-800 font-medium text-sm mb-1.5">
            Phone Number
          </label>
          <div className="relative">
            <input
              id="dealer-phone"
              type="tel"
              name="phone"
              value={dealerInfo.phone}
              onChange={handleInputChange}
              readOnly={!isEditing.phone}
              className={`w-full px-4 py-2.5 text-sm rounded-lg border ${isEditing.phone
                ? 'border-gray-300 bg-white focus:ring-2 focus:ring-[#7800B0]/10 focus:border-[#7800B0]'
                : 'border-transparent bg-gray-100 cursor-default'
                } text-gray-800`}
              placeholder="e.g. 0302190022983"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {isEditing.phone ? (
                <button
                  type="button"
                  onClick={() => handleSave("phone")}
                  className="text-xs font-medium text-[#7800B0] hover:text-[#5a0088]"
                >
                  {loadingField === "phone" ? "Saving..." : "Save"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => toggleEdit("phone")}
                  className="text-[#7800B0]"
                >
                  <FiEdit2 className="text-base" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Email (read-only) */}
        <div className="relative">
          <label htmlFor="dealer-email" className="block text-gray-800 font-medium text-sm mb-1.5">
            Email
          </label>
          <input
            id="dealer-email"
            type="email"
            name="email"
            value={dealerInfo.email}
            readOnly
            className="w-full px-4 py-2.5 text-sm rounded-lg border border-transparent bg-gray-100 text-gray-800 cursor-default"
          />
        </div>

        {/* Lead Email (for forwarding leads) */}
        <div className="relative">
          <label htmlFor="dealer-lead-email" className="block text-gray-800 font-medium text-sm mb-1.5">
            Lead Email
          </label>
          <div className="relative">
            <input
              id="dealer-lead-email"
              type="email"
              name="leadEmail"
              value={dealerInfo.leadEmail}
              onChange={handleInputChange}
              readOnly={!isEditing.leadEmail}
              className={`w-full px-4 py-2.5 text-sm rounded-lg border ${isEditing.leadEmail
                ? 'border-gray-300 bg-white focus:ring-2 focus:ring-[#7800B0]/10 focus:border-[#7800B0]'
                : 'border-transparent bg-gray-100 cursor-default'
                } text-gray-800`}
              placeholder="Where leads should be sent"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {isEditing.leadEmail ? (
                <button
                  type="button"
                  onClick={() => handleSave("leadEmail")}
                  className="text-xs font-medium text-[#7800B0] hover:text-[#5a0088]"
                >
                  {loadingField === "leadEmail" ? "Saving..." : "Save"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => toggleEdit("leadEmail")}
                  className="text-[#7800B0]"
                >
                  <FiEdit2 className="text-base" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="relative">
          <label htmlFor="dealer-address" className="block text-gray-800 font-medium text-sm mb-1.5">
            Address
          </label>
          <div className="relative">
            <input
              id="dealer-address"
              type="text"
              name="address"
              value={dealerInfo.address}
              onChange={handleInputChange}
              readOnly={!isEditing.address}
              className={`w-full px-4 py-2.5 text-sm rounded-lg border ${isEditing.address
                ? 'border-gray-300 bg-white focus:ring-2 focus:ring-[#7800B0]/10 focus:border-[#7800B0]'
                : 'border-transparent bg-gray-100 cursor-default'
                } text-gray-800`}
              placeholder="Dealership address"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {isEditing.address ? (
                <button
                  type="button"
                  onClick={() => handleSave("address")}
                  className="text-xs font-medium text-[#7800B0] hover:text-[#5a0088]"
                >
                  {loadingField === "address" ? "Saving..." : "Save"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => toggleEdit("address")}
                  className="text-[#7800B0]"
                >
                  <FiEdit2 className="text-base" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Zip / Postcode */}
        <div className="relative">
          <label htmlFor="dealer-zip" className="block text-gray-800 font-medium text-sm mb-1.5">
            Zip / Postcode
          </label>
          <div className="relative">
            <input
              id="dealer-zip"
              type="text"
              name="zip"
              value={dealerInfo.zip}
              onChange={handleInputChange}
              readOnly={!isEditing.zip}
              className={`w-full px-4 py-2.5 text-sm rounded-lg border ${isEditing.zip
                ? 'border-gray-300 bg-white focus:ring-2 focus:ring-[#7800B0]/10 focus:border-[#7800B0]'
                : 'border-transparent bg-gray-100 cursor-default'
                } text-gray-800`}
              placeholder="e.g. 2000"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {isEditing.zip ? (
                <button
                  type="button"
                  onClick={() => handleSave("zip")}
                  className="text-xs font-medium text-[#7800B0] hover:text-[#5a0088]"
                >
                  {loadingField === "zip" ? "Saving..." : "Save"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => toggleEdit("zip")}
                  className="text-[#7800B0]"
                >
                  <FiEdit2 className="text-base" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;