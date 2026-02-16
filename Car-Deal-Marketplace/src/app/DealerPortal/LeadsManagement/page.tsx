"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import { MdInfo } from "react-icons/md";
import { RiDeleteBin6Fill } from "react-icons/ri";
import { fetchDealerLeads, fetchMyListings, fetchListingById, getDealerProfile, fetchDealerPublicProfile } from "@/lib/api";

type Lead = {
  id: string;
  email: string;
  phone?: string;
  postCode?: string;
  message?: string;
  name: string;
  listingId?: string;
  dealerId?: string;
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
  const [dealerName, setDealerName] = useState<string | null>(null);
  const [dealerLoading, setDealerLoading] = useState(false);
  const [dealerError, setDealerError] = useState<string | null>(null);

  // Auth is now handled by layout ProtectedRoute  // Load leads
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await fetchDealerLeads();
        setLeads(data);
      } catch (err: any) {
        setError(err?.message || "Failed to load leads.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Load my listings once; build id -> listing map
  useEffect(() => {
    (async () => {
      try {
        setListingsLoading(true);
        const myListings: Listing[] = await fetchMyListings();
        const map: Record<string, Listing> = {};
        for (const l of myListings) map[l.id] = l;
        setListingsMap(map);
      } catch (e) {
        console.error("Failed to load my listings", e);
      } finally {
        setListingsLoading(false);
      }
    })();
  }, []);

  // Load current dealer profile once (to show dealer name)
  useEffect(() => {
    (async () => {
      try {
        setDealerLoading(true);
        const profile = await getDealerProfile();
        const name = profile?.name ?? profile?.dealerName ?? profile?.businessName ?? null;
        setDealerName(name);
      } catch (e: any) {
        console.error("Failed to load dealer profile", e);
        setDealerError(e?.message ?? "Failed to load dealer");
      } finally {
        setDealerLoading(false);
      }
    })();
  }, []);

  // Filter + sort; include listing title/bodyType in search
  const filteredLeads = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return leads
      .filter((lead) => {
        const listing = lead.listingId
          ? listingsMap[lead.listingId]
          : undefined;
        const title = listing?.title?.toLowerCase() || "";
        const bodyType = listing?.overview?.bodyType?.toLowerCase() || "";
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

  // When a lead is selected, ensure we have its listing title — fallback to single-listing fetch
  useEffect(() => {
    let mounted = true;
    async function loadListing(id?: string) {
      setModalListing(null);
      setModalListingError(null);
      if (!id) return;

      // If we already have the listing in the listingsMap, reuse it
      if (listingsMap[id]) {
        setModalListing(listingsMap[id]);
        return;
      }

      try {
        setModalListingLoading(true);
        const data = await fetchListingById(id);
        if (!mounted) return;
        setModalListing(data ?? null);
      } catch (e: any) {
        if (!mounted) return;
        setModalListingError(e?.message || "Failed to load listing");
      } finally {
        if (mounted) setModalListingLoading(false);
      }
    }

    loadListing(selectedLead?.listingId);
    return () => {
      mounted = false;
    };
  }, [selectedLead, listingsMap]);

  if (loading) return <div>Loading leads...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="flex-1 p-6">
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
      {/* Modal: lead details */}
      {selectedLead && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          aria-modal="true"
          role="dialog"
        >
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setSelectedLead(null)}
          />

          <div className="relative bg-white rounded-lg shadow-lg max-w-lg w-full mx-4 p-6 z-10">
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-lg font-semibold text-gray-900">Lead details</h3>
              <button
                onClick={() => setSelectedLead(null)}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Close
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 text-sm text-gray-700">
              <div>
                <div className="text-md font-semibold text-[#7800B0]">Name</div>
                <div className="text-md text-gray-900">{selectedLead.name}</div>
              </div>

              <div>
                <div className="text-md font-semibold text-[#7800B0]">Email</div>
                <div className="text-md text-gray-900">{selectedLead.email}</div>
              </div>

              <div>
                <div className="text-md font-semibold text-[#7800B0]">Phone</div>
                <div className="text-md text-gray-900">{selectedLead.phone ?? '—'}</div>
              </div>

              <div>
                <div className="text-md font-semibold text-[#7800B0]">Post code</div>
                <div className="text-md text-gray-900">{selectedLead.postCode ?? '—'}</div>
              </div>

              <div>
                <div className="text-md font-semibold text-[#7800B0]">Message</div>
                <div className="text-md text-gray-900">{selectedLead.message ?? '—'}</div>
              </div>

              <div>
                <div className="text-md font-semibold text-[#7800B0]">Listing</div>
                <div className="text-md text-gray-900">
                  {selectedLead.listingId ? (
                    // Prefer preloaded listing from listingsMap, otherwise use fetched modalListing
                    (() => {
                      const fromMap = listingsMap[selectedLead.listingId];
                      const src = fromMap ?? modalListing;
                      if (modalListingLoading && !src) return "Loading…";
                      if (!src) return "—";

                      // If explicit title exists, use it; otherwise compose from make/model/year
                      if (src.title) return src.title;
                      const parts: string[] = [];
                      if ((src as any).make) parts.push((src as any).make);
                      if ((src as any).model) parts.push((src as any).model);
                      if ((src as any).year) parts.push(String((src as any).year));
                      return parts.length > 0 ? parts.join(" ") : "—";
                    })()
                  ) : (
                    "—"
                  )}
                </div>
                {modalListingError && (
                  <div className="text-xs text-red-500 mt-1">{modalListingError}</div>
                )}
              </div>

              <div>
                <div className="text-md font-semibold text-[#7800B0]">Time</div>
                <div className="text-md text-gray-900">{new Date(selectedLead.createdAt).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Leads Table */}
      <div className="bg-[#F8F8F8] rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            Leads{" "}
            {listingsLoading && (
              <span className="text-xs text-gray-500">
                (loading listing details…)
              </span>
            )}
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#EFF4FA]">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Phone
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Dealer
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="bg-[#F8F8F8] divide-y divide-gray-200">
              {filteredLeads.map((lead) => {
                const listing = lead.listingId
                  ? listingsMap[lead.listingId]
                  : undefined;
                return (
                  <tr key={lead.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {lead.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {lead.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {lead.phone}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {dealerLoading ? (
                        <span className="text-sm text-gray-400">Loading…</span>
                      ) : (
                        <span className="text-sm text-gray-700">{dealerName ?? '—'}</span>
                      )}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(lead.createdAt).toLocaleString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center space-x-2">
                        <button
                          className="p-1"
                          onClick={() => setSelectedLead(lead)}
                          title="View details"
                        >
                          <MdInfo className="w-6 h-6 text-[#444444] hover:text-[#7800B0]" />
                        </button>
                        <button className="p-1">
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
                    colSpan={6}
                    className="px-6 py-4 text-center text-sm text-gray-500"
                  >
                    No leads found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}