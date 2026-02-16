"use client";

import { useState, useMemo, useEffect } from "react";
import { Search, ChevronDown, X } from "lucide-react";
import { fetchAllFinanceEstimates } from "@/lib/api";

// Leads loaded from backend for the logged-in dealer
type LeadItem = {
  id: string;
  listingId?: string;
  dealerId?: string | null;
  dealerName?: string | null;
  name: string;
  email: string;
  phone?: string | null;
  postcode?: string | null;
  message?: string | null;
  carPrice: number;
  downPaymentAmount: number;
  downPaymentType: string;
  tradeInValue: number;
  amountOwed: number;
  loanTermMonths: number;
  creditScoreLabel: string;
  estimatedApr: number;
  monthlyPayment: number;
  createdAt: string;
  listing: { title: string; image: string };
};

// 🔹 Helper to format currency
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

// 🔹 Helper to safely display values
const safeDisplay = (value: any) => (value === null || value === undefined ? "—" : value);

export default function FinancingLeads() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [selectedLead, setSelectedLead] = useState<LeadItem | null>(null);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const data = await fetchAllFinanceEstimates();
        // Map backend items to LeadItem shape expected by UI
        const mapped = (data || []).map((it: any) => ({
          id: it.id,
          listingId: it.listingId,
          dealerId: it.dealerId,
          // If controller included dealer relation, prefer that name
          dealerName: it.dealer?.name,
          name: it.name,
          email: it.email,
          phone: it.phone,
          postcode: it.postcode,
          message: it.message,
          carPrice: it.carPrice,
          downPaymentAmount: it.downPaymentAmount,
          downPaymentType: it.downPaymentType,
          tradeInValue: it.tradeInValue,
          amountOwed: it.amountOwed,
          loanTermMonths: it.loanTermMonths,
          creditScoreLabel: it.creditScoreLabel,
          estimatedApr: it.estimatedApr,
          monthlyPayment: it.monthlyPayment,
          createdAt: it.createdAt,
          listing: {
            title: it.listing ? `${it.listing.year ?? ''} ${it.listing.make ?? ''} ${it.listing.model ?? ''}`.trim() || 'Vehicle' : 'Vehicle',
            image: it.listing?.images?.[0]?.imageUrl || 'https://placehold.co/80x60/cccccc/FFFFFF?text=No+Image',
          },
        } as LeadItem));

        if (mounted) setLeads(mapped);
      } catch (err) {
        console.error('Failed to load finance leads', err);
      } finally {
        setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const filteredLeads = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return leads
      .filter((lead) => {
        return (
          (lead.name || '').toLowerCase().includes(term) ||
          (lead.email || '').toLowerCase().includes(term) ||
          ((lead.postcode || '').toLowerCase() ?? "").includes(term) ||
          ((lead.listing?.title || '') .toLowerCase() || '').includes(term)
        );
      })
      .sort((a, b) =>
        sortOrder === "newest"
          ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
  }, [searchTerm, sortOrder, leads]);

  // Close modal on ESC key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedLead(null);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  return (
    <div className="flex-1 p-6">
      {/* Search and Sort */}
      <div className="flex items-center justify-between gap-5 mb-6">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-700 w-4 h-4" />
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, email, postcode, or listing title"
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
            <ChevronDown className="w-4 h-4 text-black" />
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

      {/* Table */}
      <div className="bg-[#F8F8F8] rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Financing Leads</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#EFF4FA]">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Listing
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Dealer
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Postcode
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Monthly Payment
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
              {filteredLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-3">
                      <img
                        src={lead.listing.image}
                        alt={lead.listing.title}
                        className="w-12 h-9 object-cover rounded"
                      />
                      <span className="text-sm text-gray-900 max-w-xs truncate">
                        {lead.listing.title}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {lead.dealerName || '—'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{lead.name}</div>
                      <div className="text-sm text-gray-500">{lead.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {safeDisplay(lead.postcode)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {formatCurrency(lead.monthlyPayment)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(lead.createdAt).toLocaleDateString("en-GB")}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => setSelectedLead(lead)}
                      className="px-4 py-1.5 bg-[#7800B0] text-white text-sm rounded-lg hover:bg-blue-700 transition"
                    >
                      See Detail
                    </button>
                  </td>
                </tr>
              ))}

              {filteredLeads.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                    No financing leads found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {selectedLead && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4"
          onClick={() => setSelectedLead(null)}
        >
          <div
            className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="text-lg font-bold text-gray-900">Financing Request Details</h2>
              <button onClick={() => setSelectedLead(null)} className="text-gray-500 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Customer Info */}
              <section>
                <h3 className="text-md font-semibold text-gray-800 mb-3">Customer Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-800">
                  <div><span className="font-medium ">Name:</span> {selectedLead.name}</div>
                  <div><span className="font-medium">Email:</span> {selectedLead.email}</div>
                  <div><span className="font-medium">Phone:</span> {safeDisplay(selectedLead.phone)}</div>
                  <div><span className="font-medium">Postcode:</span> {safeDisplay(selectedLead.postcode)}</div>
                  {selectedLead.message && (
                    <div className="md:col-span-2">
                      <span className="font-medium">Message:</span> {selectedLead.message}
                    </div>
                  )}
                </div>
              </section>

              {/* Vehicle */}
              <section>
                <h3 className="text-md font-semibold text-gray-800 mb-3">Vehicle</h3>
                <div className="flex items-start space-x-4">
                  <img
                    src={selectedLead.listing.image}
                    alt={selectedLead.listing.title}
                    className="w-16 h-12 object-cover rounded"
                  />
                  <div>
                    <div className="font-medium text-gray-600">{selectedLead.listing.title}</div>
                    <div className="text-sm text-gray-600">ID: {selectedLead.listingId}</div>
                  </div>
                </div>
              </section>

              {/* Financing */}
              <section>
                <h3 className="text-md font-semibold text-gray-800 mb-3">Financing Summary</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <div><span className="font-medium">Car Price:</span> {formatCurrency(selectedLead.carPrice)}</div>
                  <div className="text-gray-600">
                    <span className="font-medium">Down Payment:</span>{" "}
                    {selectedLead.downPaymentType === "dollar"
                      ? formatCurrency(selectedLead.downPaymentAmount)
                      : `${selectedLead.downPaymentAmount}%`}
                  </div>
                  <div className="text-gray-600"><span className="font-medium">Trade-In Value:</span> {formatCurrency(selectedLead.tradeInValue)}</div>
                  <div className="text-gray-600"><span className="font-medium">Amount Owed on Trade:</span> {formatCurrency(selectedLead.amountOwed)}</div>
                  <div className="text-gray-600"><span className="font-medium">Loan Term:</span> {selectedLead.loanTermMonths} months</div>
                  <div className="text-gray-600"><span className="font-medium">Credit Tier:</span> {selectedLead.creditScoreLabel}</div>
                  <div className="text-gray-600"><span className="font-medium">Estimated APR:</span> {selectedLead.estimatedApr}%</div>
                  <div className="text-gray-600"><span className="font-medium">Monthly Payment:</span> {formatCurrency(selectedLead.monthlyPayment)}</div>
                </div>
              </section>

              {/* Request Meta */}
              <section>
                <h3 className="text-md font-semibold text-gray-800 mb-3">Date</h3>
                <div className="text-sm text-gray-600">
                  <div><span className="font-medium text-gray-600">Submitted:</span> {new Date(selectedLead.createdAt).toLocaleString("en-GB")}</div>
                  <div><span className="font-medium text-gray-600">Request ID:</span> {selectedLead.id}</div>
                </div>
              </section>
            </div>

            <div className="px-6 py-4 bg-gray-50 rounded-b-xl flex justify-end">
              <button
                onClick={() => setSelectedLead(null)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}