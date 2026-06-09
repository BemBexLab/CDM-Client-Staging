"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import { MdInfo } from "react-icons/md";
import { RiDeleteBin6Fill } from "react-icons/ri";
import { FaPencilAlt, FaCheck, FaTimes } from "react-icons/fa";
import { getAdminLeaseLeads, deleteLeaseLead, adminUpdateLeaseLeadStatus, pushLeaseLead, adminUpdateLeaseLead } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

type LeaseLead = {
    id: string;
    email: string;
    phone?: string;
    name?: string;
    leaseListingId?: string;
    dealerId?: string;
    brokerId?: string;
    address?: string;
    message?: string;
    status?: string;
    isPushed?: boolean;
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
    const [selectedLead, setSelectedLead] = useState<LeaseLead | null>(null);
    const [deletingIds, setDeletingIds] = useState<string[]>([]);
    const [pushingIds, setPushingIds] = useState<string[]>([]);
    const [isEditingId, setIsEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<Partial<LeaseLead>>({});
    const [savingId, setSavingId] = useState<string | null>(null);

    const { profile } = useAuth();
    const isAdmin = (profile?.role || "").toString().toUpperCase() === "ADMIN";

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                const data = await getAdminLeaseLeads();
                setLeads(data || []);
            } catch (err: any) {
                setError(err?.message || "Failed to load lease leads.");
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const handleEditClick = (lead: LeaseLead) => {
        setIsEditingId(lead.id);
        setEditForm({ ...lead });
        setSelectedLead(lead);
    };

    const handleCancelEdit = () => {
        setIsEditingId(null);
        setEditForm({});
    };

    const handleSaveEdit = async () => {
        if (!isEditingId) return;
        try {
            setSavingId(isEditingId);
            const { id, createdAt, dealer, broker, leaseListing, ...updatableData } = editForm as any;
            await adminUpdateLeaseLead(isEditingId, updatableData);
            setLeads((prev) => prev.map((l) => (l.id === isEditingId ? { ...l, ...editForm } : l)));
            setIsEditingId(null);
            setEditForm({});
            setSelectedLead(null);
        } catch (err: any) {
            alert(err?.message || 'Failed to update lease lead');
        } finally {
            setSavingId(null);
        }
    };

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

    const handleDelete = async (id?: string) => {
        if (!id) return;
        if (!confirm('Delete this lease lead? This action cannot be undone.')) return;
        try {
            setDeletingIds((s) => [...s, id]);
            await deleteLeaseLead(id);
            setLeads((prev) => prev.filter((l) => l.id !== id));
        } catch (err: any) {
            console.error('Failed to delete lease lead', err);
            alert(err?.message || 'Failed to delete lease lead');
        } finally {
            setDeletingIds((s) => s.filter((x) => x !== id));
        }
    };

    const handleStatusChange = async (id: string, status: string) => {
        try {
            await adminUpdateLeaseLeadStatus(id, status);
            setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
        } catch (e: any) {
            alert(e?.message || 'Failed to update status');
        }
    };

    const handlePush = async (lead?: LeaseLead) => {
        if (!lead || !lead.id) return;
        if (!confirm('Send this lead to the broker/dealer via email?')) return;
        try {
            setPushingIds((s) => [...s, lead.id]);
            // send full lead object to server route which will use SMTP and update DB
            await pushLeaseLead(lead);
            setLeads((prev) => prev.map((l) => (l.id === lead.id ? { ...l, isPushed: true } : l)));
            alert('Lead pushed to broker/dealer successfully');
        } catch (err: any) {
            console.error('Failed to push lease lead', err);
            alert(err?.message || 'Failed to push lease lead');
        } finally {
            setPushingIds((s) => s.filter((x) => x !== lead.id));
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
                                                <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Actions</th>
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
                                                        <select value={lead.status || 'New'} onChange={(e) => handleStatusChange(lead.id, e.target.value)} className="p-2 border rounded">
                                                            <option>New</option>
                                                            <option>Contacted</option>
                                                            <option>Paid</option>
                                                            <option>Open</option>
                                                            <option>Closed</option>
                                                        </select>
                                                    </td>
                                                    <td className="px-4 py-2 align-top text-sm text-gray-500">
                                                        <div className="flex items-center space-x-2">
                                                            <button onClick={() => setSelectedLead(lead)} className="p-1" title="View details"><MdInfo className="w-6 h-6 text-[#444444] hover:text-[#7800B0]" /></button>
                                                            <button onClick={() => handleEditClick(lead)} className="p-1" title="Edit"><FaPencilAlt className="w-5 h-5 text-[#444444] hover:text-[#7800B0]" /></button>
                                                            <button onClick={() => handlePush(lead)} disabled={pushingIds.includes(lead.id) || lead.isPushed} className={`px-3 py-1 text-xs rounded bg-[#7800B0] text-white hover:bg-white border-2 border-[#7800B0] hover:text-[#7800B0] ${pushingIds.includes(lead.id) || lead.isPushed ? 'opacity-50 cursor-not-allowed' : ''}`}>{pushingIds.includes(lead.id) ? 'Pushing…' : lead.isPushed ? 'Pushed' : 'Push'}</button>
                                                            <button onClick={() => handleDelete(lead.id)} disabled={deletingIds.includes(lead.id)} className={`p-1 ${deletingIds.includes(lead.id) ? 'opacity-50 cursor-not-allowed' : ''}`}><RiDeleteBin6Fill className="w-6 h-6 text-[#444444] hover:text-red-600" /></button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}

                                            {filteredLeads.length === 0 && (
                                                <tr>
                                                    <td colSpan={8} className="px-4 py-2 text-center text-sm text-gray-500">No lease leads found.</td>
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
                                            </div>
                                            <div className="text-right text-xs text-gray-500">
                                                {(() => { const { date, time } = formatDateParts(lead.createdAt); return (<div><div className="text-sm text-gray-900">{date}</div><div className="text-xs text-gray-500">{time}</div></div>); })()}
                                                <div className="mt-2 text-sm text-gray-700">{lead.dealer?.name ?? lead.broker?.name ?? lead.dealerId ?? lead.brokerId ?? '—'}</div>
                                                <div className="mt-2">
                                                    <div className="flex items-center justify-end space-x-3">
                                                        <button onClick={() => setSelectedLead(lead)} className="text-xs text-[#444444] hover:text-[#7800B0]">View</button>
                                                        <button onClick={() => handleEditClick(lead)} className="text-xs text-[#444444] hover:text-[#7800B0]">Edit</button>
                                                        <button onClick={() => handlePush(lead)} disabled={pushingIds.includes(lead.id) || lead.isPushed} className={`text-xs text-[#444444] hover:text-[#7800B0] ${pushingIds.includes(lead.id) || lead.isPushed ? 'opacity-50 cursor-not-allowed' : ''}`}>{pushingIds.includes(lead.id) ? 'Pushing…' : lead.isPushed ? 'Pushed' : 'Push'}</button>
                                                        <button onClick={() => handleDelete(lead.id)} disabled={deletingIds.includes(lead.id)} className={`text-xs text-red-600 hover:underline ${deletingIds.includes(lead.id) ? 'opacity-50 cursor-not-allowed' : ''}`}>{deletingIds.includes(lead.id) ? 'Deleting…' : 'Delete'}</button>
                                                    </div>
                                                </div>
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

            {selectedLead && (
                <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
                    <div className="absolute inset-0 bg-black/40" onClick={() => { setSelectedLead(null); setIsEditingId(null); }} />

                    <div className="relative bg-white rounded-lg shadow-lg max-w-lg w-full mx-4 p-6 z-10 overflow-y-auto max-h-[90vh]">
                        <div className="flex items-start justify-between gap-4">
                            <h3 className="text-lg font-semibold text-gray-900">{isEditingId ? 'Edit Lease Lead' : 'Lease Lead details'}</h3>
                            <button onClick={() => { setSelectedLead(null); setIsEditingId(null); }} className="text-sm text-gray-500 hover:text-gray-700">Close</button>
                        </div>

                        <div className="mt-4 grid grid-cols-1 gap-3 text-sm text-gray-700">
                            {isEditingId ? (
                                <>
                                    <div><label className="text-xs text-[#8F9BB3]">Name</label><input value={editForm.name || ''} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="w-full border p-2 rounded" /></div>
                                    <div><label className="text-xs text-[#8F9BB3]">Email</label><input value={editForm.email || ''} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} className="w-full border p-2 rounded" /></div>
                                    <div><label className="text-xs text-[#8F9BB3]">Phone</label><input value={editForm.phone || ''} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} className="w-full border p-2 rounded" /></div>
                                    <div><label className="text-xs text-[#8F9BB3]">Post Code</label><input value={editForm.address || ''} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} className="w-full border p-2 rounded" /></div>
                                    <div><label className="text-xs text-[#8F9BB3]">Message</label><textarea value={editForm.message || ''} onChange={(e) => setEditForm({ ...editForm, message: e.target.value })} className="w-full border p-2 rounded h-24" /></div>
                                    <div><label className="text-xs text-[#8F9BB3]">Status</label>
                                        <select value={editForm.status || 'New'} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })} className="w-full border p-2 rounded">
                                            <option>New</option>
                                            <option>Contacted</option>
                                            <option>Paid</option>
                                            <option>Open</option>
                                            <option>Closed</option>
                                        </select>
                                    </div>
                                    <div className="flex justify-end gap-2 pt-4">
                                        <button onClick={() => { setIsEditingId(null); setSelectedLead(null); }} className="px-4 py-2 border rounded">Cancel</button>
                                        <button onClick={handleSaveEdit} disabled={savingId === isEditingId} className="px-4 py-2 bg-[#7800B0] text-white rounded">{savingId === isEditingId ? 'Saving...' : 'Save Changes'}</button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div><div className="text-xs text-[#8F9BB3]">Name</div><div className="font-semibold text-gray-900">{selectedLead.name}</div></div>
                                    <div><div className="text-xs text-[#8F9BB3]">Email</div><div className="font-semibold text-gray-900">{selectedLead.email}</div></div>
                                    <div><div className="text-xs text-[#8F9BB3]">Phone</div><div className="font-semibold text-gray-900">{selectedLead.phone ?? '—'}</div></div>
                                    <div><div className="text-xs text-[#8F9BB3]">Post Code</div><div className="font-semibold text-gray-900">{selectedLead.address ?? '—'}</div></div>
                                    <div><div className="text-xs text-[#8F9BB3]">Dealer</div><div className="font-semibold text-gray-900">{selectedLead.dealer?.name ?? selectedLead.broker?.name ?? selectedLead.dealerId ?? selectedLead.brokerId ?? '—'}</div></div>
                                    <div><div className="text-xs text-[#8F9BB3]">Lease Listing</div><div className="font-semibold text-gray-900">{selectedLead.leaseListing ? `${selectedLead.leaseListing.year ?? ''} ${selectedLead.leaseListing.make ?? ''} ${selectedLead.leaseListing.model ?? ''}` : '—'}</div></div>
                                    <div><div className="text-xs text-[#8F9BB3]">Message</div><div className="font-semibold text-gray-900">{selectedLead.message ?? '—'}</div></div>
                                    <div><div className="text-xs text-[#8F9BB3]">Status</div><div className="font-semibold text-gray-900">{selectedLead.status}</div></div>
                                    <div><div className="text-xs text-[#8F9BB3]">Time</div><div className="font-semibold text-gray-900">{(() => { const { date, time } = formatDateParts(selectedLead.createdAt); return `${date} ${time ? '• ' + time : ''}`; })()}</div></div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
