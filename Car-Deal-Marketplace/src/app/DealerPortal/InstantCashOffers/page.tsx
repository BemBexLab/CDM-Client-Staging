import { Search, ChevronDown } from "lucide-react";
import { MdEdit } from "react-icons/md";
import { RiDeleteBin6Fill } from "react-icons/ri";

export default function InstantCashOffers() {
  const listings = [
    {
      id: 1,
      sno: "1234",
      name: "John Doe",
      plan: "$1000 monthly",
      date: "May 21, 2021",
    },
    {
      id: 2,
      sno: "1235",
      name: "John Doe",
      plan: "$1000 monthly",
      date: "June 15, 2021",
    },
    {
      id: 3,
      sno: "1236",
      name: "John Doe",
      plan: "$1000 monthly",
      date: "July 10, 2021",
    },
    {
      id: 4,
      sno: "1237",
      name: "John Doe",
      plan: "$1000 monthly",
      date: "August 5, 2021",
    },
    {
      id: 5,
      sno: "1238",
      name: "John Doe",
      plan: "$1000 monthly",
      date: "September 12, 2021",
    },
    // Add more listings as needed
  ];

  const submissionDetails = {
    vin: "1HGBH41JXMN109186",
    make: "2020 Honda Accord",
    mileage: "45,000",
    julia: "Julia Martin",
    phone: "(555) 123-4567",
    phone2: "(555) 123-4567",
  };

  const offerStatuses = [
    { label: "Pending", active: false },
    { label: "Accepted", active: true },
    { label: "Rejected", active: false },
    { label: "Closed", active: false },
  ];

  return (
    <div className="flex-1 p-6">
      {/* Search and Sort */}
      <div className="flex items-center justify-between gap-5 mb-6">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-700 w-4 h-4" />
          <input
            placeholder="Search"
            className="pl-10 text-black w-full border-2 border-[#EEEEEE] bg-[#F8F8F8] p-2 rounded-xl"
          />
        </div>
        <div className="flex items-center space-x-2">
          <button className="flex items-center space-x-2 bg-transparent">
            <span className="text-sm text-black font-bold whitespace-nowrap">
              Sort by
            </span>
            <ChevronDown className="w-4 h-4 text-black font-bold" />
          </button>
        </div>
      </div>

      {/* Listings Table */}
      <div className="bg-[#F8F8F8] rounded-lg border border-gray-200 mb-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Listings</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#EFF4FA]">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  S No.
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Plan
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-[#F8F8F8] divide-y divide-gray-200">
              {listings.map((listing) => (
                <tr key={listing.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {listing.sno}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {listing.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-sm font-normal rounded-full text-gray-500">
                      {listing.plan}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {listing.date}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center space-x-2">
                      <button className="p-1">
                        <MdEdit className="w-6 h-6 text-[#444444] hover:text-gray-400" />
                      </button>
                      <button className="p-1">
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

      {/* Bottom Section: Submission Details and Offer Management */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Submission Details View */}
        <div className="bg-[#F8F8F8] rounded-lg border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Submission Details View
            </h3>
          </div>
          <div className="p-6">
            <div className=" gap-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">VIN</span>
                <p className="text-sm text-gray-900 mt-1">
                  {submissionDetails.vin}
                </p>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Make</span>
                <p className="text-sm text-gray-900 mt-1">
                  {submissionDetails.make}
                </p>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">
                  Mileage
                </span>
                <p className="text-sm text-gray-900 mt-1">
                  {submissionDetails.mileage}
                </p>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Julia</span>
                <p className="text-sm text-gray-900 mt-1">
                  {submissionDetails.julia}
                </p>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Phone</span>
                <p className="text-sm text-gray-900 mt-1">
                  {submissionDetails.phone}
                </p>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Phone</span>
                <p className="text-sm text-gray-900 mt-1">
                  {submissionDetails.phone2}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Offer Management */}
        <div className="bg-[#F8F8F8] rounded-lg border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Offer Management
            </h3>
          </div>
          <div className="p-6">
            <div className="space-y-2">
              {offerStatuses.map((status, index) => (
                <button
                  key={index}
                  className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    status.active
                      ? "bg-[#7800B0] text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {status.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
