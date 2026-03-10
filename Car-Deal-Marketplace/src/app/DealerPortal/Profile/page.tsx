"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FiEdit2, FiCheck, FiX } from "react-icons/fi";
import { getDealerProfile, updateDealerProfile } from "@/lib/api";
import { uploadToSupabase } from "@/lib/uploadToSupabase";

const Profile = () => {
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
    const [fieldError, setFieldError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const prevValuesRef = useRef<Record<string, string>>({});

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
    }, []);

    const handleSave = async (field: "name" | "phone" | "profileImage" | "address" | "zip" | "leadEmail") => {
        setLoadingField(field);
        setFieldError(null);

        try {
            if (field === "profileImage") return;

            await updateDealerProfile({ [field]: dealerInfo[field] });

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
        if (name === 'name') setFieldError(null);
    };

    const toggleEdit = (field: "name" | "phone" | "profileImage" | "address" | "zip" | "leadEmail") => {
        setIsEditing((prev) => {
            const shouldOpen = !prev[field];
            if (shouldOpen) {
                prevValuesRef.current[field] = dealerInfo[field] ?? '';
            }
            return { ...prev, [field]: shouldOpen };
        });
    };

    const handleCancelEdit = (field: "name" | "phone" | "address" | "zip" | "leadEmail") => {
        setDealerInfo((prev) => ({ ...prev, [field]: prevValuesRef.current[field] ?? prev[field] }));
        setIsEditing((prev) => ({ ...prev, [field]: false }));
    };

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

    return (
        <div className="w-full max-w-7xl mx-auto mb-10">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                    <div className="p-6 rounded-xl bg-gradient-to-br from-purple-50 to-white shadow-lg border-2 border-[#7800B0] space-y-5 h-full">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 rounded-full bg-[#7800B0] flex items-center justify-center text-white font-bold text-xl">
                                {dealerInfo.name?.charAt(0).toUpperCase() || 'U'}
                            </div>
                            <h2 className="text-lg font-bold text-[#7800B0]">My Profile</h2>
                        </div>

                        <div className="space-y-5">
                            {/* Name Display */}
                            <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
                                <label className="block text-[#7800B0] text-xs font-semibold mb-2 uppercase tracking-wider">Full Name</label>
                                <div className="text-gray-800 font-medium text-base">{dealerInfo.name || '-'}</div>
                            </div>

                            {/* Phone Display */}
                            <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
                                <label className="block text-[#7800B0] text-xs font-semibold mb-2 uppercase tracking-wider">Phone Number</label>
                                <div className="text-gray-800 font-medium text-base">{dealerInfo.phone || '-'}</div>
                            </div>

                            {/* Email Display */}
                            <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
                                <label className="block text-[#7800B0] text-xs font-semibold mb-2 uppercase tracking-wider">Email Address</label>
                                <div className="text-gray-800 font-medium text-sm break-all">{dealerInfo.email || '-'}</div>
                            </div>

                            {/* Lead Email Display */}
                            <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
                                <label className="block text-[#7800B0] text-xs font-semibold mb-2 uppercase tracking-wider">Lead Email</label>
                                <div className="text-gray-800 font-medium text-sm break-all">{dealerInfo.leadEmail || '-'}</div>
                            </div>

                            {/* Address Display */}
                            <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
                                <label className="block text-[#7800B0] text-xs font-semibold mb-2 uppercase tracking-wider">Address</label>
                                <div className="text-gray-800 font-medium text-base">{dealerInfo.address || '-'}</div>
                            </div>

                            {/* Zip Display */}
                            <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
                                <label className="block text-[#7800B0] text-xs font-semibold mb-2 uppercase tracking-wider">Zip Code</label>
                                <div className="text-gray-800 font-medium text-base">{dealerInfo.zip || '-'}</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2">
                    <div className="p-6 rounded-xl bg-white shadow-md space-y-6">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">Edit Profile</h2>

                        <div className="flex flex-col gap-5">
                            <div>
                                <label className="block text-gray-800 font-medium text-sm mb-1.5">Name</label>
                                <div className="relative">
                                    <input id="dealer-name" type="text" name="name" value={dealerInfo.name} onChange={handleInputChange} readOnly={!isEditing.name} className={`w-full px-4 py-2.5 text-sm rounded-lg border ${isEditing.name ? 'border-gray-300 bg-white focus:ring-2 focus:ring-[#7800B0]/10 focus:border-[#7800B0]' : 'border-transparent bg-gray-100 cursor-default'} text-gray-800 transition-colors`} placeholder="e.g. Al-Madina Motors" />
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
                                        {isEditing.name ? (
                                            <div className="flex gap-1">
                                                <button type="button" onClick={() => handleSave('name')} className="p-1.5 hover:bg-green-100 rounded-md transition-colors disabled:opacity-50" title="Save"><FiCheck className="text-green-600 w-4 h-4" /></button>
                                                <button type="button" onClick={() => handleCancelEdit('name')} className="p-1.5 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50" title="Cancel"><FiX className="text-red-600 w-4 h-4" /></button>
                                            </div>
                                        ) : (
                                            <button type="button" onClick={() => toggleEdit('name')} className="text-[#7800B0]"><FiEdit2 className="text-base" /></button>
                                        )}
                                    </div>
                                </div>
                                {fieldError && <p className="mt-1.5 text-xs text-red-600 font-medium bg-red-50 px-2 py-1 rounded-md">{fieldError}</p>}
                            </div>

                            <div>
                                <label className="block text-gray-800 font-medium text-sm mb-1.5">Phone Number</label>
                                <div className="relative">
                                    <input id="dealer-phone" type="tel" name="phone" value={dealerInfo.phone} onChange={handleInputChange} readOnly={!isEditing.phone} className={`w-full px-4 py-2.5 text-sm rounded-lg border ${isEditing.phone ? 'border-gray-300 bg-white focus:ring-2 focus:ring-[#7800B0]/10 focus:border-[#7800B0]' : 'border-transparent bg-gray-100 cursor-default'} text-gray-800`} placeholder="e.g. 0302190022983" />
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                        {isEditing.phone ? (
                                            <div className="flex gap-1">
                                                <button type="button" onClick={() => handleSave('phone')} className="p-1.5 hover:bg-green-100 rounded-md transition-colors disabled:opacity-50" title="Save"><FiCheck className="text-green-600 w-4 h-4" /></button>
                                                <button type="button" onClick={() => handleCancelEdit('phone')} className="p-1.5 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50" title="Cancel"><FiX className="text-red-600 w-4 h-4" /></button>
                                            </div>
                                        ) : (
                                            <button type="button" onClick={() => toggleEdit('phone')} className="text-[#7800B0]"><FiEdit2 className="text-base" /></button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-gray-800 font-medium text-sm mb-1.5">Email</label>
                                <input type="email" value={dealerInfo.email} readOnly className="w-full px-4 py-2.5 text-sm rounded-lg border border-transparent bg-gray-100 text-gray-800 cursor-default" />
                            </div>

                            <div>
                                <label className="block text-gray-800 font-medium text-sm mb-1.5">Lead Email</label>
                                <div className="relative">
                                    <input id="dealer-lead-email" type="email" name="leadEmail" value={dealerInfo.leadEmail} onChange={handleInputChange} readOnly={!isEditing.leadEmail} className={`w-full px-4 py-2.5 text-sm rounded-lg border ${isEditing.leadEmail ? 'border-gray-300 bg-white focus:ring-2 focus:ring-[#7800B0]/10 focus:border-[#7800B0]' : 'border-transparent bg-gray-100 cursor-default'} text-gray-800`} placeholder="Where leads should be sent" />
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                        {isEditing.leadEmail ? (
                                            <div className="flex gap-1">
                                                <button type="button" onClick={() => handleSave('leadEmail')} className="p-1.5 hover:bg-green-100 rounded-md transition-colors disabled:opacity-50" title="Save"><FiCheck className="text-green-600 w-4 h-4" /></button>
                                                <button type="button" onClick={() => handleCancelEdit('leadEmail')} className="p-1.5 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50" title="Cancel"><FiX className="text-red-600 w-4 h-4" /></button>
                                            </div>
                                        ) : (
                                            <button type="button" onClick={() => toggleEdit('leadEmail')} className="text-[#7800B0]"><FiEdit2 className="text-base" /></button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-gray-800 font-medium text-sm mb-1.5">Address</label>
                                <div className="relative">
                                    <input id="dealer-address" type="text" name="address" value={dealerInfo.address} onChange={handleInputChange} readOnly={!isEditing.address} className={`w-full px-4 py-2.5 text-sm rounded-lg border ${isEditing.address ? 'border-gray-300 bg-white focus:ring-2 focus:ring-[#7800B0]/10 focus:border-[#7800B0]' : 'border-transparent bg-gray-100 cursor-default'} text-gray-800`} placeholder="Dealership address" />
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                        {isEditing.address ? (
                                            <div className="flex gap-1">
                                                <button type="button" onClick={() => handleSave('address')} className="p-1.5 hover:bg-green-100 rounded-md transition-colors disabled:opacity-50" title="Save"><FiCheck className="text-green-600 w-4 h-4" /></button>
                                                <button type="button" onClick={() => handleCancelEdit('address')} className="p-1.5 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50" title="Cancel"><FiX className="text-red-600 w-4 h-4" /></button>
                                            </div>
                                        ) : (
                                            <div className="flex gap-2">
                                                <button type="button" onClick={() => toggleEdit('address')} className="text-[#7800B0]"><FiEdit2 className="text-base" /></button>

                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-gray-800 font-medium text-sm mb-1.5">Zip / Postcode</label>
                                <div className="relative">
                                    <input id="dealer-zip" type="text" name="zip" value={dealerInfo.zip} onChange={handleInputChange} readOnly={!isEditing.zip} className={`w-full px-4 py-2.5 text-sm rounded-lg border ${isEditing.zip ? 'border-gray-300 bg-white focus:ring-2 focus:ring-[#7800B0]/10 focus:border-[#7800B0]' : 'border-transparent bg-gray-100 cursor-default'} text-gray-800`} placeholder="e.g. 2000" />
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                        {isEditing.zip ? (
                                            <div className="flex gap-1">
                                                <button type="button" onClick={() => handleSave('zip')} className="p-1.5 hover:bg-green-100 rounded-md transition-colors disabled:opacity-50" title="Save"><FiCheck className="text-green-600 w-4 h-4" /></button>
                                                <button type="button" onClick={() => handleCancelEdit('zip')} className="p-1.5 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50" title="Cancel"><FiX className="text-red-600 w-4 h-4" /></button>
                                            </div>
                                        ) : (
                                            <button type="button" onClick={() => toggleEdit('zip')} className="text-[#7800B0]"><FiEdit2 className="text-base" /></button>
                                        )}
                                    </div>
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
