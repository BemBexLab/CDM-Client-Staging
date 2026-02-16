"use client";

import { useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import { MdEdit } from "react-icons/md";
import { RiDeleteBin6Fill } from "react-icons/ri";

const Monitization = () => {
  // State for dynamic data
  const [data, setData] = useState({
    totalListings: 12452,
    totalUsers: 10125,
    leads: 12452,
    revenue: 5000,
    listingsCreated: 2000,
    leadsSubmitted: 2000,
    vehicleSales: 141528,
    salesPercentage: 92.9,
  });

  // Example function to update state
  const updateData = () => {
    setData((prevData) => ({
      ...prevData,
      totalListings: prevData.totalListings + 100,
      revenue: prevData.revenue + 500,
    }));
  };

  // UserManagement Component
  const listings = [
    { id: 1, name: "John Doe", email: "john.doe@gmail.com", type: "Seller", status: "Active", listings: "1" },
    { id: 2, name: "Jane Smith", email: "jane.smith@example.com", type: "Seller", status: "Inactive", listings: "80" },
    { id: 3, name: "Michael Johnson", email: "michael.johnson@gmail.com", type: "Seller", status: "Active", listings: "22" },
    { id: 4, name: "Emily Davis", email: "emily.davis@example.com", type: "Seller", status: "Pending", listings: "4" },
    { id: 5, name: "David Brown", email: "david.brown@gmail.com", type: "Seller", status: "Active", listings: "12" },
  ];

  return (
    <div>
      {/* Monetization Dashboard */}
      <button onClick={updateData}>Update Data</button>
      <div className="grid grid-cols-4 gap-6">
        {/* Total Listings */}
        <div className="bg-[#F8F8F8] p-6 rounded-lg shadow-sm">
          <h3 className="text-[16px] font-medium text-black mb-2">Total Listings</h3>
          <div className="text-4xl font-extrabold text-slate-800 mb-2">{data.totalListings}</div>
          <div className="text-sm text-black">New listing this month</div>
        </div>

        {/* Total Users */}
        <div className="bg-[#F8F8F8] p-6 rounded-lg shadow-sm">
          <h3 className="text-[16px] font-medium text-black mb-2">Total Users</h3>
          <div className="text-4xl font-extrabold text-slate-800 mb-2">{data.totalUsers}</div>
          <div className="text-sm text-black">Active users this month</div>
        </div>

        {/* Leads */}
        <div className="bg-[#F8F8F8] p-6 rounded-lg shadow-sm">
          <h3 className="text-[16px] font-medium text-black mb-2">Leads</h3>
          <div className="text-4xl font-extrabold text-slate-800 mb-2">{data.leads}</div>
          <div className="text-sm text-black">Active users this month</div>
        </div>

        {/* Revenue */}
        <div className="bg-[#F8F8F8] p-6 rounded-lg shadow-sm">
          <h3 className="text-[16px] font-medium text-black mb-2">Revenue</h3>
          <div className="text-4xl font-extrabold text-slate-800 mb-2">${data.revenue}</div>
          <div className="text-sm text-black">Revenue of this month</div>
        </div>
      </div>

      {/* More Monetization Content */}
      <div className="grid grid-cols-3 gap-6 mt-6">
        {/* Listings Created Chart */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-[16px] font-medium text-black mb-2">Listings Created</h3>
              <div className="text-4xl font-extrabold text-slate-800 mb-2">{data.listingsCreated}+</div>
            </div>
            <div className="text-sm text-black">40.8%</div>
          </div>
          <div className="h-32 relative">
            <svg viewBox="0 0 300 120" className="w-full h-full">
              <defs>
                <linearGradient id="purpleGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.1" />
                </linearGradient>
              </defs>
              <path d="M0,100 Q50,80 100,60 T200,40 T300,20 L300,120 L0,120 Z" fill="url(#purpleGradient)" stroke="#8b5cf6" strokeWidth="2" />
            </svg>
          </div>
        </div>

        {/* Leads Submitted Chart */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-[16px] font-medium text-black mb-2">Leads Submitted</h3>
              <div className="text-4xl font-extrabold text-slate-800 mb-2">{data.leadsSubmitted}+</div>
            </div>
            <div className="text-sm text-black">40.8%</div>
          </div>
          <div className="h-32 relative">
            <svg viewBox="0 0 300 120" className="w-full h-full">
              <path d="M0,80 Q75,60 150,70 T300,50" fill="none" stroke="#fbbf24" strokeWidth="3" />
              <circle cx="300" cy="50" r="4" fill="#fbbf24" />
            </svg>
            <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-gray-400">
              <span>5</span>
              <span>6</span>
              <span>9</span>
              <span>12</span>
              <span>14</span>
              <span>16</span>
            </div>
          </div>
        </div>

        {/* Vehicle Types Chart */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-[16px] font-medium text-black mb-2">Vehicle Types</h3>
          <div className="flex items-center justify-center">
            <div className="relative w-32 h-32">
              <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="50" stroke="#e5e7eb" strokeWidth="10" fill="none" />
                <circle cx="60" cy="60" r="50" stroke="#06b6d4" strokeWidth="10" fill="none" strokeDasharray={`${data.salesPercentage * 3.14} ${(100 - data.salesPercentage) * 3.14}`} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-lg font-bold text-slate-800">{data.vehicleSales}</div>
                <div className="text-xs text-gray-500">Sales (Product)</div>
              </div>
            </div>
          </div>
          <div className="text-center mt-4">
            <span className="text-lg font-bold text-slate-800">{data.salesPercentage}%</span>
          </div>
        </div>
      </div>

      {/* User Management Section */}
      <div className="flex-1 p-6">
        <div className="flex items-center justify-between gap-5 mb-6">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-700 w-4 h-4" />
            <input placeholder="Search" className="pl-10 text-black w-full border-2 border-[#EEEEEE] bg-[#F8F8F8] p-2 rounded-xl" />
          </div>

          <div className="flex items-center space-x-2">
            <button className="flex items-center space-x-2 bg-transparent">
              <span className="text-sm text-black font-bold whitespace-nowrap">Sort by</span>
              <ChevronDown className="w-4 h-4 text-black font-bold" />
            </button>
          </div>
        </div>

        <div className="bg-[#F8F8F8] rounded-lg border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">User List</h2>
            <button className="text-xs font-semibold text-white bg-[#7800B0] px-7 py-1">ADD USER</button>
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
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                    listings
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-[#F8F8F8] divide-y divide-gray-200">
                {listings.map((listing) => (
                  <tr key={listing.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{listing.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{listing.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{listing.type}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{listing.listings}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-sm font-semibold rounded-full ${listing.status === "Active" ? "text-[#81C926]" : listing.status === "Inactive" ? "text-[#FF5733]" : "text-[#F1C232]"}`}>
                        {listing.status}
                      </span>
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
      </div>
    </div>
  );
};

export default Monitization;
