"use client";
import { useEffect, useState } from "react";
import { Car, ChevronDown, Trash2, Phone, Edit2, Check, X } from "lucide-react";
import Image from "next/image";
import {
    getAdminLeaseListings,
    deleteAdminLeaseListing,
    approveLeaseListing,
    adminUpdateLeaseListingStatus,
    getAdminLeaseConfig,
    updateAdminLeaseConfig,
} from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

function LeaseListingRow({ listing, onReload }: { listing: any; onReload: () => Promise<void> }) {
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<string>(listing.status || 'Pending');
    const [editMode, setEditMode] = useState(false);

    // keep local status in sync if parent updates listing
    useEffect(() => {
        setStatus(listing.status || 'Pending');
    }, [listing.status, listing.contactNumber, listing.reservePrice]);

    const handleApprove = async () => {
        const confirmed = window.confirm("Approve this lease listing and make it Active?");
        if (!confirmed) return;
        setLoading(true);
        try {
            await approveLeaseListing(listing.id);
            alert("Lease listing approved");
            await onReload();
        } catch (err: any) {
            alert("Failed to approve: " + (err.message || err));
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        const confirmed = window.confirm("Delete this lease listing?");
        if (!confirmed) return;
        setLoading(true);
        try {
            await deleteAdminLeaseListing(listing.id);
            alert("Deleted");
            await onReload();
        } catch (err: any) {
            alert("Failed to delete: " + (err.message || err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <tr className="border-b border-slate-100 hover:bg-slate-50">
            <td className="py-4 px-4">
                <div className="flex items-center gap-3">
                    <div className="w-16 h-12 rounded-lg overflow-hidden bg-slate-100">
                        <Image
                            src={(listing.photos && listing.photos[0]) || "/placeholder.svg"}
                            alt={listing.make + " " + listing.model}
                            width={64}
                            height={48}
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div>
                        <h4 className="font-semibold text-slate-900">{`${listing.year} ${listing.make} ${listing.model}`}</h4>
                        <p className="text-sm text-slate-500">{listing.trim || ""}</p>
                    </div>
                </div>
            </td>
            <td className="py-4 px-4">
                <span className="text-sm text-slate-700">{listing.dealer?.name || listing.dealerName || listing.broker?.name || listing.brokerName || "—"}</span>
            </td>
            <td className="py-4 px-4">
                <span className="font-semibold text-slate-900">${listing.monthlyPayment?.toLocaleString?.() ?? listing.monthlyPayment}</span>
            </td>
            <td className="py-4 px-4">
                <span className="text-slate-700">{listing.leaseTermMonths ? `${listing.leaseTermMonths} mo` : "—"}</span>
            </td>
            <td className="py-4 px-4">
                <span className="text-slate-700">{listing.mileagePerYear ? `${listing.mileagePerYear} mi/yr` : "—"}</span>
            </td>
            <td className="py-4 px-4">
                <span className="font-semibold text-slate-900">{listing.reservePrice != null ? `$${Number(listing.reservePrice).toLocaleString()}` : "—"}</span>
            </td>
            <td className="py-4 px-4">
                <div className="flex items-center gap-3">
                    <button
                        role="switch"
                        aria-checked={status === "Active"}
                        disabled={loading || editMode}
                        onClick={async () => {
                            const prev = status;
                            const newStatus = prev === 'Active' ? 'Archived' : 'Active';
                            // optimistic UI update
                            setStatus(newStatus);
                            setLoading(true);
                            try {
                                await adminUpdateLeaseListingStatus(listing.id, newStatus);
                                // refresh parent list but don't await to avoid blocking UI
                                onReload().catch(() => { });
                            } catch (err: any) {
                                // revert on failure
                                setStatus(prev);
                                alert('Failed to update status: ' + (err?.message || err));
                            } finally {
                                setLoading(false);
                            }
                        }}
                        className={`relative inline-flex items-center h-6 w-11 rounded-full transition-colors focus:outline-none ${status === 'Active' ? 'bg-green-600' : 'bg-slate-300'} ${loading || editMode ? 'opacity-50 pointer-events-none' : ''}`}
                    >
                        <span className={`transform transition-transform inline-block w-4 h-4 bg-white rounded-full shadow-md ${status === 'Active' ? 'translate-x-5' : 'translate-x-1'}`}></span>
                    </button>
                    <span className={`text-sm font-medium ${status === 'Active' ? 'text-green-800' : 'text-yellow-800'}`}>{status || 'Pending'}</span>
                </div>
            </td>
            <td className="py-4 px-4 text-right">
                <div className="flex items-center justify-end gap-2">
                    <button
                        onClick={handleDelete}
                        disabled={loading}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            </td>
        </tr>
    );
}

export default function LeaseListingManagement() {
    const [listings, setListings] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [defaultContactNumber, setDefaultContactNumber] = useState("");
    const [defaultReservePrice, setDefaultReservePrice] = useState("");
    const [defaultDisclaimer, setDefaultDisclaimer] = useState("");
    const [editConfigMode, setEditConfigMode] = useState(false);
    const [tempContactNumber, setTempContactNumber] = useState("");
    const [tempReservePrice, setTempReservePrice] = useState("");
    const [tempDisclaimer, setTempDisclaimer] = useState("");
    const [savingConfig, setSavingConfig] = useState(false);
    const { profile } = useAuth();
    const isAdmin = (profile?.role || "").toString().toUpperCase() === "ADMIN";

    const load = async () => {
        setLoading(true);
        try {
            const res = await getAdminLeaseListings();
            const data = res?.data ?? res;
            setListings(data || []);
        } catch (e: any) {
            if (typeof window !== "undefined" && e.message?.toLowerCase()?.includes("unauthorized")) {
                window.location.href = "/Auth/login";
                return;
            }
            alert("Failed to fetch lease listings: " + (e.message || "Unknown error"));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!isAdmin) return;
        load();
        loadConfig();
    }, [isAdmin]);

    const loadConfig = async () => {
        try {
            const config = await getAdminLeaseConfig();
            const contact = String(config?.contactNumber || "");
            const reserve = String(config?.reservePrice ?? "");
            const disclaimer = String(config?.disclaimer || "");
            setDefaultContactNumber(contact);
            setDefaultReservePrice(reserve);
            setDefaultDisclaimer(disclaimer);
            setTempContactNumber(contact);
            setTempReservePrice(reserve);
            setTempDisclaimer(disclaimer);
        } catch (err: any) {
            if (typeof window !== "undefined" && err.message?.toLowerCase()?.includes("unauthorized")) {
                window.location.href = "/Auth/login";
                return;
            }
            alert("Failed to fetch lease config: " + (err.message || err));
        }
    };

    const handleDelete = async (id: string) => {
        const confirmed = window.confirm("Delete this lease listing?");
        if (!confirmed) return;
        try {
            await deleteAdminLeaseListing(id);
            await load();
            alert("Deleted");
        } catch (err: any) {
            alert("Failed to delete: " + (err.message || err));
        }
    };

    const handleEditConfig = () => {
        setTempContactNumber(defaultContactNumber);
        setTempReservePrice(defaultReservePrice);
        setTempDisclaimer(defaultDisclaimer);
        setEditConfigMode(true);
    };

    const handleSaveConfig = async () => {
        const contactNumber = tempContactNumber.replace(/\D/g, "");
        const reservePrice = Number(tempReservePrice);

        if (!Number.isFinite(reservePrice) || reservePrice < 0) {
            alert("Please enter a valid reserve price");
            return;
        }

        setSavingConfig(true);
        try {
            const saved = await updateAdminLeaseConfig({
                contactNumber,
                reservePrice,
                disclaimer: tempDisclaimer,
            });

            const savedContact = String(saved?.contactNumber || contactNumber);
            const savedReserve = String(saved?.reservePrice ?? reservePrice);
            const savedDisclaimer = String(saved?.disclaimer || "");

            setDefaultContactNumber(savedContact);
            setDefaultReservePrice(savedReserve);
            setDefaultDisclaimer(savedDisclaimer);
            setTempContactNumber(savedContact);
            setTempReservePrice(savedReserve);
            setTempDisclaimer(savedDisclaimer);
            setEditConfigMode(false);
            alert("Configuration saved successfully");
        } catch (err: any) {
            alert("Failed to save configuration: " + (err.message || err));
        } finally {
            setSavingConfig(false);
        }
    };

    const handleCancelConfig = () => {
        setEditConfigMode(false);
        setTempContactNumber(defaultContactNumber);
        setTempReservePrice(defaultReservePrice);
        setTempDisclaimer(defaultDisclaimer);
    };

    return (
        <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100 p-6">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 mb-2">Lease Listings</h1>
                        <p className="text-slate-600">Review and approve lease listings from sellers and brokers</p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
                    <div className="p-6 border-b border-slate-200">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-slate-900">Lease Listing Configuration</h2>
                            {!editConfigMode && (
                                <button
                                    onClick={handleEditConfig}
                                    className="p-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded-lg transition-colors"
                                    title="Edit Configuration"
                                >
                                    <Edit2 className="w-5 h-5" />
                                </button>
                            )}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Default Contact Number</label>
                                <input
                                    type="number"
                                    value={editConfigMode ? tempContactNumber : defaultContactNumber}
                                    onChange={(e) => editConfigMode && setTempContactNumber(e.target.value.replace(/\D/g, ""))}
                                    placeholder="e.g., 5550123"
                                    disabled={!editConfigMode}
                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 text-gray-700 disabled:bg-slate-100 disabled:cursor-not-allowed"
                                />
                                <p className="text-xs text-slate-500 mt-1">Set a default contact number for lease listings</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Default Reserve Price</label>
                                <input
                                    type="number"
                                    value={editConfigMode ? tempReservePrice : defaultReservePrice}
                                    onChange={(e) => editConfigMode && setTempReservePrice(e.target.value.replace(/[^0-9.]/g, ""))}
                                    placeholder="e.g., 500"
                                    disabled={!editConfigMode}
                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 text-gray-700 disabled:bg-slate-100 disabled:cursor-not-allowed"
                                />
                                <p className="text-xs text-slate-500 mt-1">Amount users need to pay to reserve a lease listing</p>
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 mb-2">Disclaimer</label>
                                <textarea
                                    value={editConfigMode ? tempDisclaimer : defaultDisclaimer}
                                    onChange={(e) => editConfigMode && setTempDisclaimer(e.target.value)}
                                    placeholder="Enter the default lease listing disclaimer"
                                    disabled={!editConfigMode}
                                    rows={3}
                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 text-gray-700 disabled:bg-slate-100 disabled:cursor-not-allowed"
                                />
                                <p className="text-xs text-slate-500 mt-1">Set the default disclaimer for lease listings</p>
                            </div>
                        </div>
                        {editConfigMode && (
                            <div className="flex items-center gap-2 mt-6">
                                <button
                                    onClick={handleSaveConfig}
                                    disabled={savingConfig}
                                    className="px-4 py-2 bg-[#7800B0] text-white rounded-lg hover:bg-[#5a0080] transition-colors font-medium flex items-center gap-2"
                                    title="Save"
                                >
                                    <Check className="w-4 h-4" />
                                    {savingConfig ? "Saving..." : "Save"}
                                </button>
                                <button
                                    onClick={handleCancelConfig}
                                    disabled={savingConfig}
                                    className="px-4 py-2 bg-slate-300 text-slate-700 rounded-lg hover:bg-slate-400 transition-colors font-medium flex items-center gap-2"
                                    title="Cancel"
                                >
                                    <X className="w-4 h-4" />
                                    Cancel
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
                    <div className="p-6 border-b border-slate-200">
                        <h2 className="text-xl font-bold text-slate-900 mb-4">All Lease Listings</h2>
                    </div>
                    <div className="p-6">
                        {loading ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                            </div>
                        ) : listings.length === 0 ? (
                            <div className="text-center py-12">
                                <Car className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-slate-900 mb-2">No lease listings</h3>
                                <p className="text-slate-500">Waiting for dealers or brokers to submit lease listings</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-slate-200">
                                            <th className="text-left py-3 px-4 font-semibold text-slate-900">Vehicle</th>
                                            <th className="text-left py-3 px-4 font-semibold text-slate-900">Dealer/ Broker</th>
                                            <th className="text-left py-3 px-4 font-semibold text-slate-900">Monthly</th>
                                            <th className="text-left py-3 px-4 font-semibold text-slate-900">Term</th>
                                            <th className="text-left py-3 px-4 font-semibold text-slate-900">Mileage</th>
                                            <th className="text-left py-3 px-4 font-semibold text-slate-900">Reserve Price</th>
                                            <th className="text-left py-3 px-4 font-semibold text-slate-900">Status</th>
                                            <th className="text-right py-3 px-4 font-semibold text-slate-900">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {listings.map((l: any) => (
                                            <LeaseListingRow key={l.id} listing={l} onReload={load} />
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
