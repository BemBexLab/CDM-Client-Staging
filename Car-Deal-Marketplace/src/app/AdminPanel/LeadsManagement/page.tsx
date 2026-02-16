"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import { MdInfo } from "react-icons/md";
import { RiDeleteBin6Fill } from "react-icons/ri";
import { fetchDealerLeads, fetchMyListings, getAdminLeads, getAdminListings, deleteLead, fetchListingById, fetchDealerPublicProfile } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

type Lead = {
  id: string;
  email: string;
  phone?: string;
  name: string;
  listingId?: string;
  dealerId?: string;
  postCode?: string;
  message?: string;
  dealer?: any;
  createdAt: string;
};

type Listing = {
  id: string;
  title?: string;
  overview?: {
    bodyType?: string;
    [k: string]: any;
  };
  [k: string]: any;
};

export default function LeadsManagement() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [listingsMap, setListingsMap] = useState<Record<string, Listing>>({});
  const [loading, setLoading] = useState(true);
  const [listingsLoading, setListingsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [modalListing, setModalListing] = useState<Listing | null>(null);
  const [modalListingLoading, setModalListingLoading] = useState(false);
  const [modalListingError, setModalListingError] = useState<string | null>(null);
  const [modalDealerName, setModalDealerName] = useState<string | null>(null);
  const [modalDealerLoading, setModalDealerLoading] = useState(false);
  const [modalDealerError, setModalDealerError] = useState<string | null>(null);

  // Helper to read a lead field that might use different key casing/names across APIs
  const readLeadField = (lead: any, candidates: string[]) => {
    for (const k of candidates) {
      if (lead == null) break;
      if (k in lead && lead[k] !== undefined && lead[k] !== null && lead[k] !== "") return lead[k];
    }
    return null;
  };

  const { profile } = useAuth();
  const isAdmin = (profile?.role || "").toString().toUpperCase() === "ADMIN";
  const [deletingIds, setDeletingIds] = useState<string[]>([]);

  // Auth is now handled by layout ProtectedRoute
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        if (isAdmin) {
          // Admin: fetch all leads across dealers
          const data = await getAdminLeads();
          setLeads(data || []);
        } else {
          const data = await fetchDealerLeads();
          setLeads(data || []);
        }
      } catch (err: any) {
        setError(err?.message || "Failed to load leads.");
      } finally {
        setLoading(false);
      }
    })();
  }, [isAdmin]);

  // Load my listings once; build id -> listing map
  useEffect(() => {
    (async () => {
      try {
        setListingsLoading(true);
        if (isAdmin) {
          const allListings = await getAdminListings();
          const map: Record<string, Listing> = {};
          for (const l of allListings) map[l.id] = l;
          setListingsMap(map);
        } else {
          const myListings: Listing[] = await fetchMyListings();
          const map: Record<string, Listing> = {};
          for (const l of myListings) map[l.id] = l;
          setListingsMap(map);
        }
      } catch (e) {
        console.error("Failed to load listings", e);
      } finally {
        setListingsLoading(false);
      }
    })();
  }, [isAdmin]);

  // When modal opens, fetch listing and dealer details if needed
  useEffect(() => {
    let mounted = true;
    async function loadDetails() {
      setModalListing(null);
      setModalListingError(null);
      setModalDealerName(null);
      setModalDealerError(null);

      const lid = selectedLead?.listingId;
      const did = selectedLead?.dealerId ?? selectedLead?.dealer?.id;

      if (lid) {
        // prefer listingsMap
        if (listingsMap[lid]) {
          setModalListing(listingsMap[lid]);
        } else {
          try {
            setModalListingLoading(true);
            const data = await fetchListingById(lid);
            if (!mounted) return;
            setModalListing(data ?? null);
          } catch (e: any) {
            if (!mounted) return;
            setModalListingError(e?.message ?? 'Failed to load listing');
          } finally {
            if (mounted) setModalListingLoading(false);
          }
        }
      }

      // dealer name: prefer nested dealer on the lead, otherwise fetch public profile
      if (selectedLead) {
        const nested = selectedLead.dealer;
        if (nested && (nested.name || nested.companyName)) {
          setModalDealerName(nested.name ?? nested.companyName ?? nested.email ?? null);
        } else if (did) {
          try {
            setModalDealerLoading(true);
            const profile = await fetchDealerPublicProfile(did);
            if (!mounted) return;
            setModalDealerName(profile?.name ?? profile?.dealerName ?? profile?.businessName ?? profile?.email ?? null);
          } catch (e: any) {
            if (!mounted) return;
            setModalDealerError(e?.message ?? 'Failed to load dealer');
          } finally {
            if (mounted) setModalDealerLoading(false);
          }
        }
      }
    }

    if (selectedLead) loadDetails();
    return () => { mounted = false; };
  }, [selectedLead, listingsMap]);

  // Filter + sort; include listing title/bodyType in search
  const filteredLeads = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return leads
      .filter((lead) => {
        const listing = lead.listingId
          ? listingsMap[lead.listingId]
          : undefined;
        const title = listing ? `${listing.make ?? ""} ${listing.model ?? ""} ${listing.year ?? ""}`.toLowerCase() : "";
        const bodyType = (listing?.type ?? listing?.trim ?? "").toLowerCase();
        return (
          lead.name.toLowerCase().includes(term) ||
          lead.email.toLowerCase().includes(term) ||
          (lead.phone ?? "").toLowerCase().includes(term) ||
          title.includes(term) ||
          bodyType.includes(term)
        );
      })
      .sort((a, b) =>
        sortOrder === "newest"
          ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
  }, [leads, listingsMap, searchTerm, sortOrder]);

  const formatDateParts = (iso?: string) => {
    if (!iso) return { date: '—', time: '' };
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
    if (!confirm('Delete this lead? This action cannot be undone.')) return;
    try {
      setDeletingIds((s) => [...s, id]);
      await deleteLead(id);
      setLeads((prev) => prev.filter((l) => l.id !== id));
    } catch (err: any) {
      console.error('Failed to delete lead', err);
      alert(err?.message || 'Failed to delete lead');
    } finally {
      setDeletingIds((s) => s.filter((x) => x !== id));
    }
  };

  return (
    <div className="flex-1 p-6 min-w-0 max-w-full">
      {/* Search and Sort */}
      <div className="flex items-center justify-between gap-5 mb-6">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-700 w-4 h-4" />
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, email, phone, listing title, or body type"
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

      {/* Leads Table */}
      <div className="bg-[#F8F8F8] rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            Leads
          </h2>
        </div>
        {/* Error banner (keeps layout visible) */}
        {error && (
          <div className="p-4 bg-red-50 text-red-700">Error loading leads: {error}</div>
        )}

        {/* Leads content area — show spinner or lists inside while keeping headers/search visible */}
        <div className="p-4">
          {loading ? (
            <div className="py-12 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            </div>
          ) : (
            <div>
              {/* Desktop table (shows on md+) */}
              <div className="hidden md:block overflow-x-auto min-w-0">
                <table className="w-full table-fixed">
                  {/* Modal: lead details (admin) */}
                  {selectedLead && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
                      <div className="absolute inset-0 bg-black/40" onClick={() => setSelectedLead(null)} />

                      <div className="relative bg-white rounded-lg shadow-lg max-w-lg w-full mx-4 p-6 z-10">
                        <div className="flex items-start justify-between gap-4">
                          <h3 className="text-lg font-semibold text-gray-900">Lead details</h3>
                          <button onClick={() => setSelectedLead(null)} className="text-sm text-gray-500 hover:text-gray-700">Close</button>
                        </div>

                        <div className="mt-4 grid grid-cols-1 gap-3 text-sm text-gray-700">
                          <div>
                            <div className="text-xs text-[#8F9BB3]">Name</div>
                            <div className="font-semibold text-gray-900">{selectedLead.name}</div>
                          </div>

                          <div>
                            <div className="text-xs text-[#8F9BB3]">Email</div>
                            <div className="font-semibold text-gray-900">{selectedLead.email}</div>
                          </div>

                          <div>
                            <div className="text-xs text-[#8F9BB3]">Phone</div>
                            <div className="font-semibold text-gray-900">{selectedLead.phone ?? '—'}</div>
                          </div>

                          <div>
                            <div className="text-xs text-[#8F9BB3]">Post code</div>
                            <div className="font-semibold text-gray-900">{readLeadField(selectedLead, ['postCode', 'postcode', 'post_code']) ?? '—'}</div>
                          </div>

                          <div>
                            <div className="text-xs text-[#8F9BB3]">Dealer</div>
                            <div className="font-semibold text-gray-900">{modalDealerLoading ? 'Loading…' : (modalDealerName ?? (selectedLead.dealer?.name ?? selectedLead.dealer?.companyName ?? selectedLead.dealerId ?? '—'))}</div>
                            {modalDealerError && <div className="text-xs text-red-500 mt-1">{modalDealerError}</div>}
                          </div>

                          <div>
                            <div className="text-xs text-[#8F9BB3]">Listing</div>
                            <div className="font-semibold text-gray-900">
                              {modalListingLoading && !modalListing ? 'Loading…' : (
                                modalListing ? (modalListing.title ?? `${modalListing.year ?? ''} ${modalListing.make ?? ''} ${modalListing.model ?? ''}`) : '—'
                              )}
                            </div>
                            {modalListingError && <div className="text-xs text-red-500 mt-1">{modalListingError}</div>}
                          </div>

                          <div>
                            <div className="text-xs text-[#8F9BB3]">Message</div>
                            <div className="font-semibold text-gray-900">{readLeadField(selectedLead, ['message', 'msg', 'body', 'notes']) ?? '—'}</div>
                          </div>

                          <div>
                            <div className="text-xs text-[#8F9BB3]">Time</div>
                            <div className="font-semibold text-gray-900">{(() => {
                              const { date, time } = formatDateParts(selectedLead.createdAt);
                              return `${date} ${time ? '• ' + time : ''}`;
                            })()}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  <thead className="bg-[#EFF4FA]">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                        Phone
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                        Listing Title
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                        Dealer
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="bg-[#F8F8F8] divide-y divide-gray-200">
                    {filteredLeads.map((lead) => {
                      const listing = lead.listingId ? listingsMap[lead.listingId] : undefined;
                      return (
                        <tr key={lead.id} className="hover:bg-gray-50">
                          <td className="px-4 py-2 align-top text-sm text-gray-900 break-words max-w-[12rem]">
                            {lead.name}
                          </td>
                          <td className="px-4 py-2 align-top text-sm text-gray-500 break-words max-w-[14rem]">
                            {lead.email}
                          </td>
                          <td className="px-4 py-2 align-top text-sm text-gray-500 break-words max-w-[8rem]">
                            {lead.phone}
                          </td>
                          <td className="px-4 py-2 align-top text-sm text-gray-500 break-words max-w-[16rem]">
                            {listing ? `${listing.year ?? ""} ${listing.make ?? ""} ${listing.model ?? ""}` : "—"}
                          </td>
                          <td className="px-4 py-2 align-top text-sm text-gray-500 break-words max-w-[12rem]">
                            {lead.dealer?.name ?? lead.dealer?.companyName ?? lead.dealer?.email ?? lead.dealerId ?? "—"}
                          </td>
                          <td className="px-4 py-2 align-top text-sm text-gray-500 w-36">
                            {(() => {
                              const { date, time } = formatDateParts(lead.createdAt);
                              return (
                                <div className="flex flex-col">
                                  <span className="text-sm text-gray-900">{date}</span>
                                  <span className="text-xs text-gray-500 mt-1">{time}</span>
                                </div>
                              );
                            })()}
                          </td>
                          <td className="px-4 py-2 align-top text-sm text-gray-500">
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => setSelectedLead(lead)}
                                className="p-1"
                                title="View details"
                              >
                                <MdInfo className="w-6 h-6 text-[#444444] hover:text-[#7800B0]" />
                              </button>

                              <button
                                onClick={() => handleDelete(lead.id)}
                                disabled={deletingIds.includes(lead.id)}
                                className={`p-1 ${deletingIds.includes(lead.id) ? 'opacity-50 cursor-not-allowed' : ''}`}
                              >
                                <RiDeleteBin6Fill className="w-6 h-6 text-[#444444] hover:text-red-600" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                    {filteredLeads.length === 0 && (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-4 py-2 text-center text-sm text-gray-500"
                        >
                          No leads found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Mobile list (shows on small screens) */}
              <div className="block md:hidden space-y-3">
                {filteredLeads.map((lead) => {
                  const listing = lead.listingId ? listingsMap[lead.listingId] : undefined;
                  return (
                    <div key={lead.id} className="bg-white p-4 rounded-lg shadow-sm">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="text-sm font-semibold text-gray-900">{lead.name}</div>
                          <div className="text-xs text-gray-500">{lead.email} {lead.phone ? `• ${lead.phone}` : ''}</div>
                          <div className="mt-2 text-sm text-gray-700">{listing ? `${listing.year ?? ''} ${listing.make ?? ''} ${listing.model ?? ''}` : '—'}</div>
                        </div>
                        <div className="text-right text-xs text-gray-500">
                          {(() => {
                            const { date, time } = formatDateParts(lead.createdAt);
                            return (
                              <div>
                                <div className="text-sm text-gray-900">{date}</div>
                                <div className="text-xs text-gray-500">{time}</div>
                              </div>
                            );
                          })()}
                          <div className="mt-2 text-sm text-gray-700">{lead.dealer?.name ?? lead.dealer?.dealerName ?? lead.dealer?.email ?? lead.dealerId ?? '—'}</div>
                          <div className="mt-2">
                            <div className="flex items-center justify-end space-x-3">
                              <button
                                onClick={() => setSelectedLead(lead)}
                                className="text-xs text-[#444444] hover:text-[#7800B0]"
                              >
                                View
                              </button>

                              <button
                                onClick={() => handleDelete(lead.id)}
                                disabled={deletingIds.includes(lead.id)}
                                className={`text-xs text-red-600 hover:underline ${deletingIds.includes(lead.id) ? 'opacity-50 cursor-not-allowed' : ''}`}
                              >
                                {deletingIds.includes(lead.id) ? 'Deleting…' : 'Delete'}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {filteredLeads.length === 0 && (
                  <div className="text-center text-sm text-gray-500 py-8">No leads found.</div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}