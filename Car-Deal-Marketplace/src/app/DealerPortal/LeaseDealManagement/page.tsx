import { Search, ChevronDown } from "lucide-react";
import { MdEdit } from "react-icons/md";
import { RiDeleteBin6Fill } from "react-icons/ri";

export default function LeaseDealManagement() {
  const listings = [
    {
      id: 1,
      deal: "Lease Deal A",
      payment: "$1000",
      duration: "12 months",
      validity: "May 21, 2021",
    },
    {
      id: 2,
      deal: "Lease Deal B",
      payment: "$1200",
      duration: "24 months",
      validity: "June 18, 2021",
    },
    {
      id: 3,
      deal: "Lease Deal C",
      payment: "$800",
      duration: "6 months",
      validity: "July 10, 2021",
    },
    {
      id: 4,
      deal: "Lease Deal D",
      payment: "$1500",
      duration: "18 months",
      validity: "August 5, 2021",
    },
    {
      id: 5,
      deal: "Lease Deal E",
      payment: "$950",
      duration: "12 months",
      validity: "September 15, 2021",
    },
    // Add more deals as needed
  ];

  return (
    <div className="flex-1 p-6">
      {/* Search and Sort */}
      <div className="flex items-center justify-between gap-5 mb-6">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-700 w-4 h-4" />
          <input placeholder="Search" className="pl-10 text-black w-full  border-2 border-[#EEEEEE] bg-[#F8F8F8] p-2 rounded-xl" />
        </div>

        <div className="flex items-center space-x-2">
          <button  className="flex items-center space-x-2 bg-transparent">
            <span className="text-sm text-black font-bold whitespace-nowrap">Sort by</span>
            <ChevronDown className="w-4 h-4 text-black font-bold" />
          </button>
        </div>
      </div>

      {/* Listings Table */}
      <div className="bg-[#F8F8F8] rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Lease Deals</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#EFF4FA]">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Deal
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Payment
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Duration
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Validity
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-[#F8F8F8] divide-y divide-gray-200">
              {listings.map((listing) => (
                <tr key={listing.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{listing.deal}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{listing.payment}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-sm text-gray-500">
                      {listing.duration}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{listing.validity}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center space-x-2">
                      <button  className="p-1">
                        <MdEdit className="w-6 h-6 text-[#444444] hover:text-gray-400" />
                      </button>
                      <button  className="p-1">
                        <RiDeleteBin6Fill className="w-6 h-6 text-[#444444] hover:text-red-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
