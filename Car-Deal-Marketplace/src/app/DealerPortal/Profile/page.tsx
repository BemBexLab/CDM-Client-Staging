"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FiEdit2, FiCheck, FiX, FiUser, FiPhone, FiMail, FiMapPin, FiHash, FiPlus } from "react-icons/fi";
import { getDealerProfile, updateDealerProfile } from "@/lib/api";
import { uploadToSupabase } from "@/lib/uploadToSupabase";

const Profile = () => {
    const [dealerInfo, setDealerInfo] = useState({
        name: "",
        email: "",
        phone: "",
        fakePhone: "",
        description: "",
        address: "",
        zip: "",
        leadEmail: "",
        profileImage: "",
    });
    const [isEditing, setIsEditing] = useState({
        name: false,
        email: false,
        phone: false,
        fakePhone: false,
        description: false,
        address: false,
        zip: false,
        leadEmail: false,
        profileImage: false,
    });
    const [loadingField, setLoadingField] = useState<string | null>(null);
    const [fieldError, setFieldError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const prevValuesRef = useRef<Record<string, string>>({});
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isImageEditing, setIsImageEditing] = useState(false);
    const [imageRemoved, setImageRemoved] = useState(false);

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const profile = await getDealerProfile();
                setDealerInfo({
                    name: profile.name || "",
                    email: profile.email || "",
                    phone: profile.phone || "",
                    fakePhone: profile.fakePhone || profile.fake_phone || "",
                    description: profile.description || "",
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

    const handleSave = async (field: "name" | "phone" | "fakePhone" | "description" | "profileImage" | "address" | "zip" | "leadEmail") => {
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
                fakePhone: profile.fakePhone || profile.fake_phone || "",
                description: profile.description || "",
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
                fakePhone: profile.fakePhone || profile.fake_phone || "",
                description: profile.description || "",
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

    const handleRemoveFakePhone = async () => {
        if (!confirm('Remove fake phone number? This cannot be undone.')) return;
        setLoadingField('fakePhone');
        setFieldError(null);
        try {
            await updateDealerProfile({ fakePhone: null });
            const profile = await getDealerProfile();
            setDealerInfo({
                name: profile.name || "",
                email: profile.email || "",
                phone: profile.phone || "",
                fakePhone: profile.fakePhone || profile.fake_phone || "",
                description: profile.description || "",
                address: profile.address || "",
                zip: profile.zip || "",
                leadEmail: profile.leadEmail || profile.lead_email || "",
                profileImage: profile.profileImage || "",
            });
            setIsEditing((prev) => ({ ...prev, fakePhone: false }));
        } catch (e: any) {
            setFieldError(e?.message || 'Failed to remove fake phone');
        } finally {
            setLoadingField(null);
        }
    };

    const handleRemoveDescription = async () => {
        if (!confirm('Remove description? This cannot be undone.')) return;
        setLoadingField('description');
        setFieldError(null);
        try {
            await updateDealerProfile({ description: null });
            const profile = await getDealerProfile();
            setDealerInfo({
                name: profile.name || "",
                email: profile.email || "",
                phone: profile.phone || "",
                fakePhone: profile.fakePhone || profile.fake_phone || "",
                description: profile.description || "",
                address: profile.address || "",
                zip: profile.zip || "",
                leadEmail: profile.leadEmail || profile.lead_email || "",
                profileImage: profile.profileImage || "",
            });
            setIsEditing((prev) => ({ ...prev, description: false }));
        } catch (e: any) {
            setFieldError(e?.message || 'Failed to remove description');
        } finally {
            setLoadingField(null);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target as HTMLInputElement | HTMLTextAreaElement;
        setDealerInfo((prev) => ({ ...prev, [name]: value }));
        if (name === 'name') setFieldError(null);
    };

    const toggleEdit = (field: "name" | "phone" | "fakePhone" | "description" | "profileImage" | "address" | "zip" | "leadEmail") => {
        setIsEditing((prev) => {
            const shouldOpen = !prev[field];
            if (shouldOpen) {
                prevValuesRef.current[field] = dealerInfo[field] ?? '';
            }
            return { ...prev, [field]: shouldOpen };
        });
    };

    const handleCancelEdit = (field: "name" | "phone" | "fakePhone" | "description" | "address" | "zip" | "leadEmail") => {
        setDealerInfo((prev) => ({ ...prev, [field]: prevValuesRef.current[field] ?? prev[field] }));
        setIsEditing((prev) => ({ ...prev, [field]: false }));
    };

    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        // selecting a new file cancels any pending removal
        setImageRemoved(false);
        // revoke previous preview if any
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        // create a local preview and enter image editing mode; do not upload yet
        const url = URL.createObjectURL(file);
        setSelectedFile(file);
        setPreviewUrl(url);
        setIsImageEditing(true);
        setFieldError(null);
    };

    const saveSelectedImage = async () => {
        if (!selectedFile && !imageRemoved) return;
        setLoadingField('profileImage');
        setFieldError(null);
        try {
            if (selectedFile) {
                const url = await uploadToSupabase(selectedFile);
                await updateDealerProfile({ profileImage: url });
            } else if (imageRemoved) {
                await updateDealerProfile({ profileImage: null });
            }

            const profile = await getDealerProfile();
            setDealerInfo({
                name: profile.name || "",
                email: profile.email || "",
                phone: profile.phone || "",
                fakePhone: profile.fakePhone || profile.fake_phone || "",
                description: profile.description || "",
                address: profile.address || "",
                zip: profile.zip || "",
                leadEmail: profile.leadEmail || profile.lead_email || "",
                profileImage: profile.profileImage || "",
            });

            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
            setSelectedFile(null);
            setPreviewUrl(null);
            setIsImageEditing(false);
            setImageRemoved(false);
        } catch (err: any) {
            console.error('saveSelectedImage error:', err);
            setFieldError(err?.message || 'Image upload failed. Please try again.');
        } finally {
            setLoadingField(null);
        }
    };

    const cancelSelectedImage = () => {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setSelectedFile(null);
        setPreviewUrl(null);
        setIsImageEditing(false);
        setImageRemoved(false);
        setFieldError(null);
    };

    const markRemoveProfileImage = () => {
        // mark the profile image as removed locally (to be applied on Save)
        setImageRemoved(true);
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            setPreviewUrl(null);
        }
        setSelectedFile(null);
        setFieldError(null);
    };

    const handleRemoveProfileImage = async () => {
        if (!confirm('Remove profile image? This cannot be undone.')) return;
        setLoadingField('profileImage');
        setFieldError(null);
        try {
            await updateDealerProfile({ profileImage: null });
            const profile = await getDealerProfile();
            setDealerInfo({
                name: profile.name || "",
                email: profile.email || "",
                phone: profile.phone || "",
                fakePhone: profile.fakePhone || profile.fake_phone || "",
                description: profile.description || "",
                address: profile.address || "",
                zip: profile.zip || "",
                leadEmail: profile.leadEmail || profile.lead_email || "",
                profileImage: profile.profileImage || "",
            });
        } catch (e: any) {
            setFieldError(e?.message || 'Failed to remove image');
        } finally {
            setLoadingField(null);
        }
    };

    return (
        <div className="w-full max-w-7xl mx-auto mb-10">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 mt-6 lg:mt-12">
                    <div className="p-6 pt-14 rounded-xl bg-gradient-to-br from-purple-50 to-white shadow-lg border-2 border-[#7800B0] space-y-5 h-full relative">
                        <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 w-24 h-24 rounded-full bg-[#7800B0] flex items-center justify-center text-white font-bold text-2xl shadow-lg border-4 border-white overflow-hidden z-10">
                            {previewUrl ? (
                                <img src={previewUrl} alt="Selected preview" className="object-cover w-full h-full" />
                            ) : (!imageRemoved && dealerInfo.profileImage) ? (
                                <Image src={dealerInfo.profileImage} alt="Profile" width={96} height={96} className="object-cover w-full h-full" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-white font-bold text-2xl">
                                    {dealerInfo.name?.charAt(0).toUpperCase() || 'U'}
                                </div>
                            )}
                        </div>

                        <div className="pt-2 pb-4 text-center">
                            <h3 className="text-xl font-semibold text-gray-800">{dealerInfo.name || 'Unnamed Dealer'}</h3>
                            <p className="text-sm text-gray-500 break-all">{dealerInfo.email || '-'}</p>
                            {dealerInfo.description ? (
                                <p className="mt-2 text-sm text-gray-600 px-2">{dealerInfo.description}</p>
                            ) : null}
                        </div>

                        <div className="grid grid-cols-1 gap-3">
                            <div className="flex items-start gap-3 bg-white p-3 rounded-lg shadow-sm border border-purple-50 hover:shadow-md transition-shadow">
                                <div className="w-10 h-10 rounded-full bg-[#7800B0] flex items-center justify-center text-white">
                                    <FiPhone className="w-4 h-4" />
                                </div>
                                <div className="flex-1">
                                    <div className="text-xs text-gray-500 uppercase tracking-wide">Phone</div>
                                    <div className="text-sm font-medium text-gray-800"><a href={`tel:${dealerInfo.phone}`} className="hover:underline">{dealerInfo.phone || '-'}</a></div>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 bg-white p-3 rounded-lg shadow-sm border border-purple-50 hover:shadow-md transition-shadow">
                                <div className="w-10 h-10 rounded-full bg-[#7800B0] flex items-center justify-center text-white">
                                    <FiUser className="w-4 h-4" />
                                </div>
                                <div className="flex-1">
                                    <div className="text-xs text-gray-500 uppercase tracking-wide">Fake Phone</div>
                                    {dealerInfo.fakePhone ? (
                                        <div className="text-sm font-medium text-gray-800"><a href={`tel:${dealerInfo.fakePhone}`} className="hover:underline">{dealerInfo.fakePhone}</a></div>
                                    ) : (
                                        <div className="text-sm font-medium text-gray-800">-</div>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-start gap-3 bg-white p-3 rounded-lg shadow-sm border border-purple-50 hover:shadow-md transition-shadow">
                                <div className="w-10 h-10 rounded-full bg-[#7800B0] flex items-center justify-center text-white">
                                    <FiMail className="w-4 h-4" />
                                </div>
                                <div className="flex-1">
                                    <div className="text-xs text-gray-500 uppercase tracking-wide">Email</div>
                                    <div className="text-sm font-medium text-gray-800 break-all"><a href={`mailto:${dealerInfo.email}`} className="hover:underline">{dealerInfo.email || '-'}</a></div>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 bg-white p-3 rounded-lg shadow-sm border border-purple-50 hover:shadow-md transition-shadow">
                                <div className="w-10 h-10 rounded-full bg-[#7800B0] flex items-center justify-center text-white">
                                    <FiMail className="w-4 h-4" />
                                </div>
                                <div className="flex-1">
                                    <div className="text-xs text-gray-500 uppercase tracking-wide">Lead Email</div>
                                    <div className="text-sm font-medium text-gray-800 break-all"><a href={`mailto:${dealerInfo.leadEmail}`} className="hover:underline">{dealerInfo.leadEmail || '-'}</a></div>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 bg-white p-3 rounded-lg shadow-sm border border-purple-50 hover:shadow-md transition-shadow">
                                <div className="w-10 h-10 rounded-full bg-[#7800B0] flex items-center justify-center text-white">
                                    <FiMapPin className="w-4 h-4" />
                                </div>
                                <div className="flex-1">
                                    <div className="text-xs text-gray-500 uppercase tracking-wide">Address</div>
                                    <div className="text-sm font-medium text-gray-800">{dealerInfo.address || '-'}</div>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 bg-white p-3 rounded-lg shadow-sm border border-purple-50 hover:shadow-md transition-shadow">
                                <div className="w-10 h-10 rounded-full bg-[#7800B0] flex items-center justify-center text-white">
                                    <FiHash className="w-4 h-4" />
                                </div>
                                <div className="flex-1">
                                    <div className="text-xs text-gray-500 uppercase tracking-wide">Zip Code</div>
                                    <div className="text-sm font-medium text-gray-800">{dealerInfo.zip || '-'}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2">
                    <div className="p-6 rounded-xl bg-white shadow-md space-y-6">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">Edit Profile</h2>

                        <div className="flex items-center gap-4 mb-4">
                            <div className="relative">
                                <div
                                    onClick={() => { if (isImageEditing) fileInputRef.current?.click(); }}
                                    onKeyDown={(e) => { if (isImageEditing && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fileInputRef.current?.click(); } }}
                                    role={isImageEditing ? 'button' : undefined}
                                    tabIndex={isImageEditing ? 0 : undefined}
                                    className={`w-20 h-20 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center border border-gray-200 relative ${isImageEditing ? 'cursor-pointer' : ''}`}>
                                    {previewUrl ? (
                                        <img src={previewUrl} alt="Selected preview" className="object-cover w-full h-full" />
                                    ) : (!imageRemoved && dealerInfo.profileImage) ? (
                                        <Image src={dealerInfo.profileImage} alt="Profile" width={80} height={80} className="object-cover w-full h-full" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                                            <FiPlus className="w-6 h-6" />
                                        </div>
                                    )}

                                    {/* Pencil edit icon (bottom-right) - moved outside to avoid clipping */}
                                </div>

                                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />

                                {/* Save / Cancel shown after selection */}
                                {isImageEditing && (
                                    <div className="mt-2 flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={saveSelectedImage}
                                            disabled={!(selectedFile || imageRemoved) || loadingField === 'profileImage'}
                                            className={`${(selectedFile || imageRemoved) && loadingField !== 'profileImage' ? 'px-3 py-1 text-sm bg-[#7800B0] text-white rounded' : 'px-3 py-1 text-sm bg-gray-100 text-gray-400 rounded cursor-not-allowed'}`}>
                                            Save
                                        </button>
                                        <button type="button" onClick={cancelSelectedImage} className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded border">Cancel</button>
                                        {loadingField === 'profileImage' && <p className="text-sm text-gray-500 ml-2">Processing image...</p>}
                                        {fieldError && <p className="text-sm text-red-600 ml-2">{fieldError}</p>}
                                    </div>
                                )}

                                {/* EDIT / DELETE buttons placed outside the circle to avoid overflow clipping */}
                                {!isImageEditing && (
                                    <button type="button" onClick={() => { setIsImageEditing(true); fileInputRef.current?.click(); }} aria-label="Edit profile photo" className="absolute -right-4 -bottom-4 bg-white p-1.5 rounded-full shadow text-[#7800B0] border border-gray-100 z-20">
                                        <FiEdit2 className="w-4 h-4" />
                                    </button>
                                )}

                                {isImageEditing && (
                                    <button type="button" onClick={markRemoveProfileImage} className="absolute -top-2 -right-2 bg-white p-1 rounded-full shadow text-red-600 border border-gray-100 z-20">
                                        <FiX className="w-3 h-3" />
                                    </button>
                                )}
                            </div>
                        </div>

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
                                <label className="block text-gray-800 font-medium text-sm mb-1.5">Tracking Phone Number</label>
                                <div className="relative">
                                    <input id="dealer-fake-phone" type="tel" name="fakePhone" value={dealerInfo.fakePhone} onChange={handleInputChange} readOnly={!isEditing.fakePhone} className={`w-full px-4 py-2.5 text-sm rounded-lg border ${isEditing.fakePhone ? 'border-gray-300 bg-white focus:ring-2 focus:ring-[#7800B0]/10 focus:border-[#7800B0]' : 'border-transparent bg-gray-100 cursor-default'} text-gray-800`} placeholder="Optional number for public display" />
                                    {/* <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                        {isEditing.fakePhone ? (
                                            <div className="flex gap-1">
                                                <button type="button" onClick={() => handleSave('fakePhone')} className="p-1.5 hover:bg-green-100 rounded-md transition-colors disabled:opacity-50" title="Save"><FiCheck className="text-green-600 w-4 h-4" /></button>
                                                <button type="button" onClick={() => handleCancelEdit('fakePhone')} className="p-1.5 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50" title="Cancel"><FiX className="text-red-600 w-4 h-4" /></button>
                                            </div>
                                        ) : (
                                            <div className="flex gap-2">
                                                <button type="button" onClick={() => toggleEdit('fakePhone')} className="text-[#7800B0]"><FiEdit2 className="text-base" /></button>
                                            </div>
                                        )}
                                    </div> */}
                                </div>
                            </div>

                            <div>
                                <label className="block text-gray-800 font-medium text-sm mb-1.5">Description</label>
                                <div className="relative">
                                    <textarea id="dealer-description" name="description" value={dealerInfo.description} onChange={handleInputChange} readOnly={!isEditing.description} rows={4} className={`w-full px-4 py-2.5 text-sm rounded-lg border ${isEditing.description ? 'border-gray-300 bg-white focus:ring-2 focus:ring-[#7800B0]/10 focus:border-[#7800B0]' : 'border-transparent bg-gray-100 cursor-default'} text-gray-800`} placeholder="Short description about your dealership (public)"></textarea>
                                    <div className="absolute right-3 top-2">
                                        {isEditing.description ? (
                                            <div className="flex gap-1 items-center">
                                                <button type="button" onClick={() => handleSave('description')} className="p-1.5 hover:bg-green-100 rounded-md transition-colors disabled:opacity-50" title="Save"><FiCheck className="text-green-600 w-4 h-4" /></button>
                                                <button type="button" onClick={() => handleCancelEdit('description')} className="p-1.5 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50" title="Cancel"><FiX className="text-red-600 w-4 h-4" /></button>
                                            </div>
                                        ) : (
                                            <button type="button" onClick={() => toggleEdit('description')} className="text-[#7800B0]"><FiEdit2 className="text-base" /></button>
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
