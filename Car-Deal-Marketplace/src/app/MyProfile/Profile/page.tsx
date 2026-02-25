"use client";

import Image from "next/image";
import { FiEdit2, FiCheck, FiX } from "react-icons/fi";
import { useEffect, useState } from "react";
import { getDealerProfile, updateDealerProfile } from "@/lib/api";
import { useRouter } from "next/navigation";

const Profile = () => {
  const router = useRouter();
  const [dealerInfo, setDealerInfo] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Edit states
  const [editingName, setEditingName] = useState(false);
  const [editingPhone, setEditingPhone] = useState(false);
  const [editingZip, setEditingZip] = useState(false);
  const [editedName, setEditedName] = useState("");
  const [editedPhone, setEditedPhone] = useState("");
  const [editedZip, setEditedZip] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await getDealerProfile();
        if (!mounted) return;
        setDealerInfo({
          name: data.name,
          email: data.email,
          phone: data.phone,
          zip: data.zip,
          profileImage: data.profileImage || null,
          role: data.role || 'BUYER',
        });
      } catch (err) {
        console.error('Failed to load profile:', err);
        // If unauthorized, redirect to login
        try {
          router.push('/Auth/login');
        } catch { }
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => { mounted = false; };
  }, [router]);

  const handleEditName = () => {
    setEditedName(dealerInfo.name);
    setEditingName(true);
  };

  const handleEditPhone = () => {
    setEditedPhone(dealerInfo.phone || "");
    setEditingPhone(true);
  };

  const handleSaveName = async () => {
    if (!editedName.trim()) {
      alert("Name cannot be empty");
      return;
    }
    try {
      setSaving(true);
      await updateDealerProfile({ name: editedName });
      setDealerInfo({ ...dealerInfo, name: editedName });
      setEditingName(false);
    } catch (error) {
      console.error("Failed to update name:", error);
      alert("Failed to update name. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleSavePhone = async () => {
    try {
      setSaving(true);
      await updateDealerProfile({ phone: editedPhone });
      setDealerInfo({ ...dealerInfo, phone: editedPhone });
      setEditingPhone(false);
    } catch (error) {
      console.error("Failed to update phone:", error);
      alert("Failed to update phone. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelName = () => {
    setEditingName(false);
    setEditedName("");
  };

  const handleCancelPhone = () => {
    setEditingPhone(false);
    setEditedPhone("");
  };

  const handleEditZip = () => {
    setEditedZip(dealerInfo.zip || "");
    setEditingZip(true);
  };

  const handleSaveZip = async () => {
    try {
      setSaving(true);
      await updateDealerProfile({ zip: editedZip });
      setDealerInfo({ ...dealerInfo, zip: editedZip });
      setEditingZip(false);
    } catch (error) {
      console.error("Failed to update zip:", error);
      alert("Failed to update zip. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelZip = () => {
    setEditingZip(false);
    setEditedZip("");
  };

  if (loading) {
    return <div className="p-6">Loading profile...</div>;
  }

  if (!dealerInfo) {
    return <div className="p-6">Unable to load profile.</div>;
  }

  return (
    <div className="p-6 rounded-xl bg-white space-y-6 w-full max-w-3xl mb-10 shadow-md">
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
            className="absolute bottom-2 right-2 flex items-center justify-center w-7 h-7 rounded-full bg-white shadow-sm border border-gray-200 cursor-not-allowed opacity-50"
            aria-label="Profile image editing disabled"
          >
            <FiEdit2 className="text-gray-400" />
          </div>
        </div>
      </div> */}

      {/* Name / Phone / Email (read-only) */}
      <div className="flex flex-col w-full max-w-sm gap-5">
        {/* Name */}
        <div>
          <label className="block text-gray-800 font-medium text-sm mb-1.5">
            Name
          </label>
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
              <button
                onClick={handleEditName}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-gray-200 rounded-md transition-colors"
                title="Edit name"
              >
                <FiEdit2 className="text-gray-600 w-4 h-4" />
              </button>
            ) : (
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                <button
                  onClick={handleSaveName}
                  disabled={saving}
                  className="p-1.5 hover:bg-green-100 rounded-md transition-colors disabled:opacity-50"
                  title="Save"
                >
                  <FiCheck className="text-green-600 w-4 h-4" />
                </button>
                <button
                  onClick={handleCancelName}
                  disabled={saving}
                  className="p-1.5 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50"
                  title="Cancel"
                >
                  <FiX className="text-red-600 w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>



        {/* Email */}
        <div>
          <label className="block text-gray-800 font-medium text-sm mb-1.5">
            Email
          </label>
          <input
            type="email"
            value={dealerInfo.email}
            readOnly
            className="w-full px-4 py-2.5 text-sm rounded-lg border border-gray-200 bg-gray-100 text-gray-800 cursor-default"
          />
        </div>

        {/* Phone */}
        <div>
          <label className="block text-gray-800 font-medium text-sm mb-1.5">
            Phone Number
          </label>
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
              <button
                onClick={handleEditPhone}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-gray-200 rounded-md transition-colors"
                title="Edit phone"
              >
                <FiEdit2 className="text-gray-600 w-4 h-4" />
              </button>
            ) : (
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                <button
                  onClick={handleSavePhone}
                  disabled={saving}
                  className="p-1.5 hover:bg-green-100 rounded-md transition-colors disabled:opacity-50"
                  title="Save"
                >
                  <FiCheck className="text-green-600 w-4 h-4" />
                </button>
                <button
                  onClick={handleCancelPhone}
                  disabled={saving}
                  className="p-1.5 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50"
                  title="Cancel"
                >
                  <FiX className="text-red-600 w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Zip */}
        <div>
          <label className="block text-gray-800 font-medium text-sm mb-1.5">
            Zip Code
          </label>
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
              <button
                onClick={handleEditZip}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-gray-200 rounded-md transition-colors"
                title="Edit zip"
              >
                <FiEdit2 className="text-gray-600 w-4 h-4" />
              </button>
            ) : (
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                <button
                  onClick={handleSaveZip}
                  disabled={saving}
                  className="p-1.5 hover:bg-green-100 rounded-md transition-colors disabled:opacity-50"
                  title="Save"
                >
                  <FiCheck className="text-green-600 w-4 h-4" />
                </button>
                <button
                  onClick={handleCancelZip}
                  disabled={saving}
                  className="p-1.5 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50"
                  title="Cancel"
                >
                  <FiX className="text-red-600 w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;