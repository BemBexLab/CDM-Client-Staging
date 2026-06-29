"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import { MdInfo } from "react-icons/md";
import { RiDeleteBin6Fill } from "react-icons/ri";
import { useAuth } from "@/components/AuthProvider";
import { getAdminLeaseDealReservations, deleteAdminLeaseDealReservation } from "@/lib/api";

type LeaseDealReservation = {
    id: string;
    customerName: string;
    customerEmail: string;
    customerPhone?: string;
    customerAddress?: string;
    customerCity?: string;
    customerState?: string;
    customerZip?: string;
    amountPaid: number;
    currency: string;
    stripePaymentId?: string;
    leaseListingId: string;
    dealerId?: string;
    brokerId?: string;
    leaseLeadId?: string;
    status: string;
    createdAt: string;
    updatedAt: string;
    leaseListing?: {
        year?: number;
        make?: string;
        model?: string;
        trim?: string;
    };
    dealer?: { name?: string; email?: string; phone?: string };
    broker?: { name?: string; email?: string; phone?: string };
};

const DetailItem = ({ label, value }: { label: string; value?: any }) => (
    <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</div>
        <div className="mt-1 text-sm font-semibold text-gray-900 break-words">{value || '—'}</div>
    </div>
);

export default function LeaseDealReservationsManagement() {
    const [reservations, setReservations] = useState<LeaseDealReservation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
    const [showSortDropdown, setShowSortDropdown] = useState(false);
    const [selectedReservation, setSelectedReservation] = useState<LeaseDealReservation | null>(null);
    const [deletingIds, setDeletingIds] = useState<string[]>([]);

    const { profile } = useAuth();
    const isAdmin = (profile?.role || "").toString().toUpperCase() === "ADMIN";

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        setError(null);

        getAdminLeaseDealReservations()
            .then((data) => {
                if (!mounted) return;
                setReservations(Array.isArray(data) ? data : []);
            })
            .catch((err) => {
                if (!mounted) return;
                console.error("Failed to load lease deal reservations", err);
                setError(err?.message || "Failed to load reservations.");
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });

        return () => { mounted = false; };
    }, []);

    const filteredReservations = useMemo(() => {
        const term = searchTerm.toLowerCase();
        return reservations
            .filter((res) => {
                const title = res.leaseListing ? `${res.leaseListing.make ?? ""} ${res.leaseListing.model ?? ""} ${res.leaseListing.year ?? ""} ${res.leaseListing.trim ?? ""}`.toLowerCase() : "";
                return (
                    (res.customerName || "").toLowerCase().includes(term) ||
                    (res.customerEmail || "").toLowerCase().includes(term) ||
                    (res.customerPhone || "").toLowerCase().includes(term) ||
                    title.includes(term)
                );
            })
            .sort((a, b) =>
                sortOrder === "newest"
                    ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                    : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            );
    }, [reservations, searchTerm, sortOrder]);

    const formatTableDate = (iso?: string) => {
        if (!iso) return { date: "—", time: "" };
        const d = new Date(iso);
        const date = d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
        const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        return { date, time };
    };

    const formatFullDate = (iso?: string) => {
        if (!iso) return '—';
        const d = new Date(iso);
        return d.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleDelete = async (id?: string) => {
        if (!id) return;
        if (!confirm('Delete this reservation? This action cannot be undone.')) return;
        setDeletingIds((s) => [...s, id]);
        try {
            await deleteAdminLeaseDealReservation(id);
            setReservations((prev) => prev.filter((r) => r.id !== id));
            if (selectedReservation?.id === id) setSelectedReservation(null);
        } catch (err: any) {
            alert(err?.message || 'Failed to delete reservation.');
        } finally {
            setDeletingIds((s) => s.filter((x) => x !== id));
        }
    };

    return (
        <div className="flex-1 p-6 min-w-0 max-w-full">
            <div className="flex items-center justify-between gap-5 mb-6">
                <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-700 w-4 h-4" />
                    <input
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search by name, email, phone, or listing"
                        className="pl-10 text-black w-full border-2 border-[#EEEEEE] bg-[#F8F8F8] p-2 rounded-xl"
                    />
                </div>

                <div className="relative">
                    <button
                        onClick={() => setShowSortDropdown(!showSortDropdown)}
                        className="flex items-center space-x-2 bg-transparent"
                    >
                        <span className="text-sm text-black font-bold whitespace-nowrap">
                            Sort by: {sortOrder === "newest" ? "Newest" : "Oldest"}
                        </span>
                        <ChevronDown className="w-4 h-4 text-black font-bold" />
                    </button>

                    {showSortDropdown && (
                        <div className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded shadow-lg z-10">
                            <div
                                className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-black"
                                onClick={() => {
                                    setSortOrder("newest");
                                    setShowSortDropdown(false);
                                }}
                            >
                                Newest
                            </div>
                            <div
                                className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-black"
                                onClick={() => {
                                    setSortOrder("oldest");
                                    setShowSortDropdown(false);
                                }}
                            >
                                Oldest
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-[#F8F8F8] rounded-lg border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-lg font-medium text-gray-900">Lease Deal Reservations</h2>
                </div>

                {error && (
                    <div className="p-4 bg-red-50 text-red-700 border-b border-red-200">Error loading reservations: {error}</div>
                )}

                <div className="p-4">
                    {loading ? (
                        <div className="py-12 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                        </div>
                    ) : (
                        <div>
                            <div className="hidden md:block overflow-x-auto min-w-0">
                                <div className="rounded-lg overflow-hidden">
                                    <table className="w-full table-auto">
                                        <thead className="bg-[#EFF4FA]">
                                            <tr>
                                                <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Customer Name</th>
                                                <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Email</th>
                                                <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Phone</th>
                                                <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Lease Listing</th>
                                                <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Amount Paid</th>
                                                <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Status</th>
                                                <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Date</th>
                                                <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Actions</th>
                                            </tr>
                                        </thead>

                                        <tbody className="bg-[#F8F8F8] divide-y divide-gray-200">
                                            {filteredReservations.map((res) => (
                                                <tr key={res.id} className="hover:bg-gray-50">
                                                    <td className="px-4 py-2 align-top text-sm text-gray-900 break-words max-w-[12rem] whitespace-normal">{res.customerName}</td>
                                                    <td className="px-4 py-2 align-top text-sm text-gray-500 break-words max-w-[14rem] whitespace-normal">{res.customerEmail}</td>
                                                    <td className="px-4 py-2 align-top text-sm text-gray-500 break-words max-w-[8rem] whitespace-normal">{res.customerPhone || '—'}</td>
                                                    <td className="px-4 py-2 align-top text-sm text-gray-500 break-words max-w-[16rem] whitespace-normal">
                                                        {res.leaseListing ? `${res.leaseListing.year ?? ''} ${res.leaseListing.make ?? ''} ${res.leaseListing.model ?? ''}${res.leaseListing.trim ? ` ${res.leaseListing.trim}` : ''}` : '—'}
                                                    </td>
                                                    <td className="px-4 py-2 align-top text-sm text-gray-900 font-semibold break-words max-w-[10rem] whitespace-normal">{res.amountPaid.toFixed(2)} {res.currency.toUpperCase()}</td>
                                                    <td className="px-4 py-2 align-top text-sm text-gray-500 w-36 whitespace-normal">{(() => { const { date, time } = formatTableDate(res.createdAt); return <div className="flex flex-col"><span className="text-sm text-gray-900">{date}</span><span className="text-xs text-gray-500 mt-1">{time}</span></div>; })()}</td>
                                                    <td className="px-4 py-2 align-top">
                                                        <span className="inline-block rounded-xl bg-green-100 px-2.5 py-0.5 text-sm font-medium text-green-700">
                                                            {res.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-2 align-top text-sm text-gray-500">
                                                        <div className="flex items-center space-x-2">
                                                            <button onClick={() => setSelectedReservation(res)} className="p-1" title="View details"><MdInfo className="w-6 h-6 text-[#444444] hover:text-[#7800B0]" /></button>
                                                            <button onClick={() => handleDelete(res.id)} disabled={deletingIds.includes(res.id)} className={`p-1 ${deletingIds.includes(res.id) ? 'opacity-50 cursor-not-allowed' : ''}`}><RiDeleteBin6Fill className="w-6 h-6 text-[#444444] hover:text-red-600" /></button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}

                                            {filteredReservations.length === 0 && (
                                                <tr>
                                                    <td colSpan={7} className="px-4 py-8 text-center text-sm text-gray-500">No lease deal reservations found.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="block md:hidden space-y-3">
                                {filteredReservations.map((res) => (
                                    <div key={res.id} className="bg-white p-4 rounded-lg shadow-sm">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <div className="text-sm font-semibold text-gray-900">{res.customerName}</div>
                                                <div className="text-xs text-gray-500">{res.customerEmail} {res.customerPhone ? `• ${res.customerPhone}` : ''}</div>
                                                <div className="mt-2 text-sm text-gray-700">
                                                    {res.leaseListing ? `${res.leaseListing.year ?? ''} ${res.leaseListing.make ?? ''} ${res.leaseListing.model ?? ''}${res.leaseListing.trim ? ` ${res.leaseListing.trim}` : ''}` : '—'}
                                                </div>
                                                <div className="mt-1 text-sm font-bold text-gray-900">{res.amountPaid.toFixed(2)} {res.currency.toUpperCase()}</div>
                                            </div>
                                            <div className="text-right text-xs text-gray-500">
                                                {(() => { const { date, time } = formatTableDate(res.createdAt); return (<div><div className="text-sm text-gray-900">{date}</div><div className="text-xs text-gray-500">{time}</div></div>); })()}
                                                <div className="mt-2">
                                                    <div className="flex items-center justify-end space-x-3">
                                                        <button onClick={() => setSelectedReservation(res)} className="text-xs text-[#444444] hover:text-[#7800B0]">View</button>
                                                        <button onClick={() => handleDelete(res.id)} disabled={deletingIds.includes(res.id)} className={`text-xs text-red-600 hover:underline ${deletingIds.includes(res.id) ? 'opacity-50 cursor-not-allowed' : ''}`}>{deletingIds.includes(res.id) ? 'Deleting…' : 'Delete'}</button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {filteredReservations.length === 0 && (<div className="text-center text-sm text-gray-500 py-8">No lease deal reservations found.</div>)}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {selectedReservation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedReservation(null)} />

                    <div className="relative bg-white rounded-2xl shadow-2xl max-w-3xl w-full mx-4 z-10 overflow-hidden flex flex-col max-h-[90vh]">
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
                            <h3 className="text-xl font-bold text-gray-900">Reservation Details</h3>
                            <button onClick={() => setSelectedReservation(null)} className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-200">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Body */}
                        <div className="p-6 overflow-y-auto bg-white">
                            {(() => {
                                const fullAddress = [
                                    selectedReservation.customerAddress,
                                    selectedReservation.customerCity,
                                    selectedReservation.customerState,
                                    selectedReservation.customerZip
                                ].filter(Boolean).join(', ') || '—';

                                const dealerOrBroker = selectedReservation.dealer || selectedReservation.broker;
                                const dealerOrBrokerType = selectedReservation.dealer ? "Dealer" : selectedReservation.broker ? "Broker" : "Dealer/Broker";

                                return (
                                    <>
                                        <div className="mb-6">
                                            <h4 className="text-sm font-semibold text-[#7800B0] uppercase tracking-wider mb-3 border-b border-gray-200 pb-2">Customer Information</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <DetailItem label="Name" value={selectedReservation.customerName} />
                                                <DetailItem label="Email" value={selectedReservation.customerEmail} />
                                                <DetailItem label="Phone" value={selectedReservation.customerPhone} />
                                                <DetailItem label="Address" value={fullAddress} />
                                            </div>
                                        </div>

                                        <div className="mb-6">
                                            <h4 className="text-sm font-semibold text-[#7800B0] uppercase tracking-wider mb-3 border-b border-gray-200 pb-2">Vehicle Information</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <DetailItem label="Year" value={selectedReservation.leaseListing?.year} />
                                                <DetailItem label="Make" value={selectedReservation.leaseListing?.make} />
                                                <DetailItem label="Model" value={selectedReservation.leaseListing?.model} />
                                                <DetailItem label="Trim" value={selectedReservation.leaseListing?.trim} />
                                            </div>
                                        </div>

                                        <div className="mb-6">
                                            <h4 className="text-sm font-semibold text-[#7800B0] uppercase tracking-wider mb-3 border-b border-gray-200 pb-2">{dealerOrBrokerType} Information</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <DetailItem label="Name" value={dealerOrBroker?.name} />
                                                <DetailItem label="Email" value={dealerOrBroker?.email} />
                                                <DetailItem label="Phone" value={dealerOrBroker?.phone} />
                                            </div>
                                        </div>

                                        <div className="mb-2">
                                            <h4 className="text-sm font-semibold text-[#7800B0] uppercase tracking-wider mb-3 border-b border-gray-200 pb-2">Payment & Status</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <DetailItem label="Amount Paid" value={`${selectedReservation.amountPaid.toFixed(2)} ${selectedReservation.currency.toUpperCase()}`} />
                                                <DetailItem label="Status" value={selectedReservation.status} />
                                                <DetailItem label="Stripe Payment ID" value={selectedReservation.stripePaymentId} />
                                                <DetailItem label="Created At" value={formatFullDate(selectedReservation.createdAt)} />
                                                <DetailItem label="Updated At" value={formatFullDate(selectedReservation.updatedAt)} />
                                            </div>
                                        </div>
                                    </>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}