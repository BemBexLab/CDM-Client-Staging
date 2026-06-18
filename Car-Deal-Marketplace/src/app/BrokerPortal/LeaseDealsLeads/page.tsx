"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import { fetchMyLeaseLeads } from "@/lib/api";

type LeaseLead = {
    id: string;
    email: string;
    phone?: string;
    name?: string;
    leaseListingId?: string;
    dealerId?: string;
    brokerId?: string;
    message?: string;
    status?: string;
    dealer?: any;
    broker?: any;
    leaseListing?: any;
    createdAt: string;
};

export default function LeaseLeadsManagement() {
    const [leads, setLeads] = useState<LeaseLead[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
    const [showSortDropdown, setShowSortDropdown] = useState(false);

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                const data = await fetchMyLeaseLeads();
                setLeads(data || []);
            } catch (err: any) {
                setError(err?.message || "Failed to load lease leads.");
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const filteredLeads = useMemo(() => {
        const term = searchTerm.toLowerCase();
        return leads
            .filter((lead) => {
                const title = lead.leaseListing ? `${lead.leaseListing.make ?? ""} ${lead.leaseListing.model ?? ""} ${lead.leaseListing.year ?? ""}`.toLowerCase() : "";
                return (
                    (lead.name || "").toLowerCase().includes(term) ||
                    (lead.email || "").toLowerCase().includes(term) ||
                    (lead.phone || "").toLowerCase().includes(term) ||
                    title.includes(term)
                );
            })
            .sort((a, b) =>
                sortOrder === "newest"
                    ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                    : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            );
    }, [leads, searchTerm, sortOrder]);

    const formatDateParts = (iso?: string) => {
        if (!iso) return { date: "—", time: "" };
        const d = new Date(iso);
        const date = d.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
        const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        return { date, time };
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
                    <h2 className="text-lg font-medium text-gray-900">Lease Leads</h2>
                </div>
                {error && (
                    <div className="p-4 bg-red-50 text-red-700">Error loading lease leads: {error}</div>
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
                                                <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Name</th>
                                                <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Email</th>
                                                <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Phone</th>
                                                <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Lease Listing</th>
                                                <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Dealer/Broker</th>
                                                <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Date</th>
                                                <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Status</th>
                                            </tr>
                                        </thead>

                                        <tbody className="bg-[#F8F8F8] divide-y divide-gray-200">
                                            {filteredLeads.map((lead) => (
                                                <tr key={lead.id} className="hover:bg-gray-50">
                                                    <td className="px-4 py-2 align-top text-sm text-gray-900 break-words max-w-[12rem] whitespace-normal">{lead.name}</td>
                                                    <td className="px-4 py-2 align-top text-sm text-gray-500 break-words max-w-[14rem] whitespace-normal">{lead.email}</td>
                                                    <td className="px-4 py-2 align-top text-sm text-gray-500 break-words max-w-[8rem] whitespace-normal">{lead.phone}</td>
                                                    <td className="px-4 py-2 align-top text-sm text-gray-500 break-words max-w-[16rem] whitespace-normal">{lead.leaseListing ? `${lead.leaseListing.year ?? ''} ${lead.leaseListing.make ?? ''} ${lead.leaseListing.model ?? ''}` : '—'}</td>
                                                    <td className="px-4 py-2 align-top text-sm text-gray-500 break-words max-w-[12rem] whitespace-normal">{lead.dealer?.name ?? lead.broker?.name ?? lead.dealerId ?? lead.brokerId ?? '—'}</td>
                                                    <td className="px-4 py-2 align-top text-sm text-gray-500 w-36 whitespace-normal">{(() => { const { date, time } = formatDateParts(lead.createdAt); return <div className="flex flex-col"><span className="text-sm text-gray-900">{date}</span><span className="text-xs text-gray-500 mt-1">{time}</span></div>; })()}</td>
                                                    <td className="px-4 py-2 align-top text-sm text-gray-500">
                                                        <span className="px-2 py-1 text-xs font-medium rounded bg-gray-200 text-gray-800">
                                                            {lead.status || 'Unpaid'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}

                                            {filteredLeads.length === 0 && (
                                                <tr>
                                                    <td colSpan={7} className="px-4 py-2 text-center text-sm text-gray-500">No lease leads found.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="block md:hidden space-y-3">
                                {filteredLeads.map((lead) => (
                                    <div key={lead.id} className="bg-white p-4 rounded-lg shadow-sm">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <div className="text-sm font-semibold text-gray-900">{lead.name}</div>
                                                <div className="text-xs text-gray-500">{lead.email} {lead.phone ? `• ${lead.phone}` : ''}</div>
                                                <div className="mt-2 text-sm text-gray-700">{lead.leaseListing ? `${lead.leaseListing.year ?? ''} ${lead.leaseListing.make ?? ''} ${lead.leaseListing.model ?? ''}` : '—'}</div>
                                                <div className="mt-2 text-xs font-medium text-gray-600">Status: {lead.status || 'Unpaid'}</div>
                                            </div>
                                            <div className="text-right text-xs text-gray-500">
                                                {(() => { const { date, time } = formatDateParts(lead.createdAt); return (<div><div className="text-sm text-gray-900">{date}</div><div className="text-xs text-gray-500">{time}</div></div>); })()}
                                                <div className="mt-2 text-sm text-gray-700">{lead.dealer?.name ?? lead.broker?.name ?? lead.dealerId ?? lead.brokerId ?? '—'}</div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {filteredLeads.length === 0 && (<div className="text-center text-sm text-gray-500 py-8">No lease leads found.</div>)}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
