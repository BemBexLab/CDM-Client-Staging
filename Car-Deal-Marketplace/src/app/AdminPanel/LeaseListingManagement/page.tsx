"use client";
import { useEffect, useState } from "react";
import { Car, ChevronDown, Trash2 } from "lucide-react";
import Image from "next/image";
import {
    getAdminLeaseListings,
    deleteLeaseListing,
    approveLeaseListing,
    adminUpdateLeaseListingStatus,
} from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

function LeaseListingRow({ listing, onReload }: { listing: any; onReload: () => Promise<void> }) {
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<string>(listing.status || 'Pending');

    // keep local status in sync if parent updates listing
    useEffect(() => {
        setStatus(listing.status || 'Pending');
    }, [listing.status]);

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
            await deleteLeaseListing(listing.id);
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
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-3">
                        <button
                            role="switch"
                            aria-checked={status === "Active"}
                            disabled={loading}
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
                            className={`relative inline-flex items-center h-6 w-11 rounded-full transition-colors focus:outline-none ${status === 'Active' ? 'bg-green-600' : 'bg-slate-300'} ${loading ? 'opacity-50 pointer-events-none' : ''}`}
                        >
                            <span className={`transform transition-transform inline-block w-4 h-4 bg-white rounded-full shadow-md ${status === 'Active' ? 'translate-x-5' : 'translate-x-1'}`}></span>
                        </button>
                        <span className={`text-sm font-medium ${status === 'Active' ? 'text-green-800' : 'text-yellow-800'}`}>{status || 'Pending'}</span>
                    </div>
                </div>
            </td>
            <td className="py-4 px-4">
                <div className="flex items-center justify-end gap-2">
                    <button
                        onClick={handleDelete}
                        disabled={loading}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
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
    }, [isAdmin]);

    const handleDelete = async (id: string) => {
        const confirmed = window.confirm("Delete this lease listing?");
        if (!confirmed) return;
        try {
            await deleteLeaseListing(id);
            await load();
            alert("Deleted");
        } catch (err: any) {
            alert("Failed to delete: " + (err.message || err));
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 mb-2">Lease Listings</h1>
                        <p className="text-slate-600">Review and approve lease listings from sellers and brokers</p>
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
