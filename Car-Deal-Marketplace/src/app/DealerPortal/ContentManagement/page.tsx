"use client";

import { useState } from "react";
import {
  Search,
  ChevronDown,
  Bold,
  Italic,
  Underline,
  Type,
  AlignLeft,
  AlignCenter,
  AlignRight,

} from "lucide-react";
import { MdEdit } from "react-icons/md";

export default function ContentManagementDashboard() {
  
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);

  const pageData = [
    { name: "Page Name", lastUpdate: "10/06/2025", updatedBy: "Jhon Smith" },
    { name: "Page Name", lastUpdate: "10/06/2025", updatedBy: "Jhon Smith" },
    { name: "Page Name", lastUpdate: "10/06/2025", updatedBy: "Jhon Smith" },
    { name: "Page Name", lastUpdate: "10/06/2025", updatedBy: "Jhon Smith" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6 max-w-3/4">
          <div className="relative flex-1 ">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search"
              className="w-full border-2 text-black border-[#EEEEEE] rounded-md pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent bg-[#F8F8F8]"
            />
          </div>
          <div className="relative ml-4">
            <button
              onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
              className="flex items-center px-4 py-2  rounded-md :outline-none  text-black "
            >
              Sort by <ChevronDown className="ml-2 w-4 h-4" />
            </button>
            {sortDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                <div className="py-1">
                  <button className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    Name
                  </button>
                  <button className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    Date
                  </button>
                  <button className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    Author
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
    <div className="flex space-x-6">
      {/* Pages List */}
      <div className="flex-1  rounded-lg bg-[#F8F8F8] border-2 border-[#EEEEEE] ">
        

        <div className="px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-800">Pages list</h2>
        </div>

        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-600 ">
                    Page name
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Latest update
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Updated by
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {pageData.map((page, index) => (
                  <tr key={index} className="border-b border-gray-100">
                    <td className="py-4 px-4 ">
                      <div className="flex items-center space-x-3">
                        <div className="w-6 h-6 bg-[#7800B0] rounded-lg flex items-center justify-center border border-[#7800B0]">
                          <span className="text-white text-xs">✓</span>
                        </div>
                        <span className="text-gray-800">{page.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-gray-600">
                      {page.lastUpdate}
                    </td>
                    <td className="py-4 px-4 text-gray-600">
                      {page.updatedBy}
                    </td>
                    <td className="py-4 px-4">
                      <button className="p-2 text-black hover:text-gray-400 hover:bg-gray-100 rounded-md transition-colors">
                        <MdEdit className="w-6 h-6" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Manage FAQs */}
      <div className="w-80  bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">Manage FAQs</h2>
        </div>
        <div className="p-6">
          {/* Text Formatting Toolbar */}
          <div className="flex items-center space-x-2 mb-4 pb-4 border-b border-gray-200">
            <button className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors">
              <Bold className="w-4 h-4" />
            </button>
            <button className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors">
              <Italic className="w-4 h-4" />
            </button>
            <button className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors">
              <Underline className="w-4 h-4" />
            </button>
            <button className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors">
              <Type className="w-4 h-4" />
            </button>
            <div className="w-px h-6 bg-gray-300 mx-2"></div>
            <button className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors">
              <AlignLeft className="w-4 h-4" />
            </button>
            <button className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors">
              <AlignCenter className="w-4 h-4" />
            </button>
            <button className="p-2 text-black hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors">
              <AlignRight className="w-4 h-4" />
            </button>
          </div>

          {/* FAQ Content */}
          <div>
            <h3 className="font-semibold text-lg mb-3 text-gray-800">
              FAQs Heading
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Lorem Ipsum is simply dummy text of the printing and typesetting
              industry. Lorem Ipsum has been the industry&apos;s standard dummy text
              ever since the 1500s, when an unknown printer took a galley of
              type and scrambled it to make a type specimen book.
            </p>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
