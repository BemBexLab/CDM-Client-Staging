"use client";

import { useState, useMemo, useEffect } from "react";
import { Search, ChevronDown, X } from "lucide-react";
import { fetchTradeIns } from '@/lib/api';

// Match your Prisma schema
type TradeInLead = {
    id: string;
    stateOfRegistration: string;
    licensePlateOrVin: string;
    zipCode: string;
    year: number;
    make: string;
    model: string;
    vin: string;
    trim?: string;
    mileage: number;
    mileageConfirmed: boolean;
    exteriorColor?: string;
    options: string[];
    ownershipStatus: string;
    accidentHistory: string;
    carCondition: string;
    tireCondition: string;
    wheelDamage: boolean;
    mechanicalDefects: boolean;
    drivingIssues: boolean;
    exteriorDamage: boolean;
    windshieldIssues: boolean;
    aftermarketParts: boolean;
    smokedIn: boolean;
    numberOfKeys: string;
    considerTradeIn: boolean;
    interestedIn: string[];
    lookingFor?: string;
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    createdAt: string;
};

const safeDisplay = (value: any) => (value === null || value === undefined ? "—" : value);
const formatBoolean = (val: boolean) => (val ? "Yes" : "No");


export default function TradeInLeads() {
    const [searchTerm, setSearchTerm] = useState("");
    const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
    const [showSortDropdown, setShowSortDropdown] = useState(false);
    const [selectedLead, setSelectedLead] = useState<TradeInLead | null>(null);
    const [leads, setLeads] = useState<TradeInLead[]>([]);
    const [loading, setLoading] = useState(false);

    // 🔹 Load demo data on mount
    useEffect(() => {
        setLoading(true);
        // Fetch trade-in leads from backend
        fetchTradeIns()
            .then((data) => {
                // Expecting array of trade-in records
                setLeads(Array.isArray(data) ? data : []);
            })
            .catch((err) => {
                console.error('Failed to load trade-in leads:', err);
                setLeads([]);
            })
            .finally(() => setLoading(false));
    }, []);

    const filteredLeads = useMemo(() => {
        const term = searchTerm.toLowerCase();
        return leads
            .filter((lead) => {
                return (
                    `${lead.firstName} ${lead.lastName}`.toLowerCase().includes(term) ||
                    lead.email.toLowerCase().includes(term) ||
                    lead.phone.toLowerCase().includes(term) ||
                    lead.zipCode.toLowerCase().includes(term) ||
                    `${lead.year} ${lead.make} ${lead.model}`.toLowerCase().includes(term) ||
                    lead.vin.toLowerCase().includes(term)
                );
            })
            .sort((a, b) =>
                sortOrder === "newest"
                    ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                    : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            );
    }, [searchTerm, sortOrder, leads]);

    // Close modal on ESC
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") setSelectedLead(null);
        };
        window.addEventListener("keydown", handleEsc);
        return () => window.removeEventListener("keydown", handleEsc);
    }, []);

    const fullName = (lead: TradeInLead) => `${lead.firstName} ${lead.lastName}`;

    return (
        <div className="flex-1 p-6">
            {/* Search and Sort */}
            <div className="flex items-center justify-between gap-5 mb-6">
                <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-700 w-4 h-4" />
                    <input
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search by name, email, phone, ZIP, VIN, or vehicle"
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
                    <h2 className="text-lg font-medium text-gray-900">Trade-In Leads</h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-[#EFF4FA]">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                                    Vehicle
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                                    Customer
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                                    Contact
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                                    ZIP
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
                                        <div>
                                            <div className="text-sm font-medium text-gray-900">
                                                {lead.year} {lead.make} {lead.model}
                                            </div>
                                            <div className="text-xs text-gray-500">VIN: {lead.vin}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">{fullName(lead)}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {lead.email}<br />
                                        {lead.phone}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {lead.zipCode}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {new Date(lead.createdAt).toLocaleDateString("en-GB")}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <button
                                            onClick={() => setSelectedLead(lead)}
                                            className="px-4 py-1.5 bg-[#7800B0] text-white text-sm rounded-lg hover:bg-purple-700 transition"
                                        >
                                            See Detail
                                        </button>
                                    </td>
                                </tr>
                            ))}

                            {filteredLeads.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                                        No trade-in leads found.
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
                            <h2 className="text-lg font-bold text-gray-900">Trade-In Request Details</h2>
                            <button onClick={() => setSelectedLead(null)} className="text-gray-500 hover:text-gray-700">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Customer Info */}
                            <section>
                                <h3 className="text-md font-semibold text-gray-800 mb-3">Customer Information</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-800">
                                    <div><span className="font-medium">Name:</span> {fullName(selectedLead)}</div>
                                    <div><span className="font-medium">Email:</span> {selectedLead.email}</div>
                                    <div><span className="font-medium">Phone:</span> {selectedLead.phone}</div>
                                    <div><span className="font-medium">ZIP Code:</span> {selectedLead.zipCode}</div>
                                </div>
                            </section>

                            {/* Vehicle Details */}
                            <section>
                                <h3 className="text-md font-semibold text-gray-800 mb-3">Vehicle Details</h3>
                                <div className="text-sm text-gray-600 space-y-1">
                                    <div><span className="font-medium">Year / Make / Model:</span> {selectedLead.year} {selectedLead.make} {selectedLead.model}</div>
                                    <div><span className="font-medium">VIN:</span> {selectedLead.vin}</div>
                                    <div><span className="font-medium">Trim:</span> {safeDisplay(selectedLead.trim)}</div>
                                    <div><span className="font-medium">Mileage:</span> {selectedLead.mileage.toLocaleString()} {selectedLead.mileageConfirmed ? "(Confirmed)" : "(Unconfirmed)"}</div>
                                    <div><span className="font-medium">Exterior Color:</span> {safeDisplay(selectedLead.exteriorColor)}</div>
                                    <div><span className="font-medium">State of Registration:</span> {selectedLead.stateOfRegistration}</div>
                                    <div><span className="font-medium">License Plate or VIN:</span> {selectedLead.licensePlateOrVin}</div>
                                </div>
                            </section>

                            {/* Vehicle Condition */}
                            <section>
                                <h3 className="text-md font-semibold text-gray-800 mb-3">Condition & History</h3>
                                <div className="text-sm text-gray-600 space-y-1">
                                    <div><span className="font-medium">Ownership Status:</span> {selectedLead.ownershipStatus}</div>
                                    <div><span className="font-medium">Accident History:</span> {selectedLead.accidentHistory}</div>
                                    <div><span className="font-medium">Car Condition:</span> {selectedLead.carCondition}</div>
                                    <div><span className="font-medium">Tire Condition:</span> {selectedLead.tireCondition}</div>
                                    <div><span className="font-medium">Options:</span> {selectedLead.options.length ? selectedLead.options.join(", ") : "—"} </div>
                                </div>
                            </section>

                            {/* Damage & Issues */}
                            <section>
                                <h3 className="text-md font-semibold text-gray-800 mb-3">Issues & Modifications</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                                    <div><span className="font-medium">Wheel Damage:</span> {formatBoolean(selectedLead.wheelDamage)}</div>
                                    <div><span className="font-medium">Mechanical Defects:</span> {formatBoolean(selectedLead.mechanicalDefects)}</div>
                                    <div><span className="font-medium">Driving Issues:</span> {formatBoolean(selectedLead.drivingIssues)}</div>
                                    <div><span className="font-medium">Exterior Damage:</span> {formatBoolean(selectedLead.exteriorDamage)}</div>
                                    <div><span className="font-medium">Windshield Issues:</span> {formatBoolean(selectedLead.windshieldIssues)}</div>
                                    <div><span className="font-medium">Aftermarket Parts:</span> {formatBoolean(selectedLead.aftermarketParts)}</div>
                                    <div><span className="font-medium">Smoked In:</span> {formatBoolean(selectedLead.smokedIn)}</div>
                                    <div><span className="font-medium">Number of Keys:</span> {selectedLead.numberOfKeys}</div>
                                </div>
                            </section>

                            {/* Intent & Preferences */}
                            <section>
                                <h3 className="text-md font-semibold text-gray-800 mb-3">Customer Intent</h3>
                                <div className="text-sm text-gray-600 space-y-1">
                                    <div><span className="font-medium">Considering Trade-In:</span> {formatBoolean(selectedLead.considerTradeIn)}</div>
                                    <div><span className="font-medium">Interested In:</span> {selectedLead.interestedIn.length ? selectedLead.interestedIn.join(", ") : "—"}</div>
                                    <div><span className="font-medium">Looking For:</span> {safeDisplay(selectedLead.lookingFor)}</div>
                                </div>
                            </section>

                            {/* Request Meta */}
                            <section>
                                <h3 className="text-md font-semibold text-gray-800 mb-3">Request Info</h3>
                                <div className="text-sm text-gray-600">
                                    <div><span className="font-medium">Submitted:</span> {new Date(selectedLead.createdAt).toLocaleString("en-GB")}</div>
                                    <div><span className="font-medium">Request ID:</span> {selectedLead.id}</div>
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