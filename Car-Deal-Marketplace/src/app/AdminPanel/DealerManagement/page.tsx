import Image from "next/image";

export default function DealerManagementDashboard() {
  const dealers = [
    { name: "Page Name", location: "10/06/2025", status: "Active" },
    { name: "Page Name", location: "10/06/2025", status: "Offline" },
    { name: "Page Name", location: "10/06/2025", status: "Active" },
    { name: "Page Name", location: "10/06/2025", status: "Active" },
  ];

  const chartData = [
    { month: "Jan", value: 180 },
    { month: "Feb", value: 400 },
    { month: "Mar", value: 320 },
    { month: "Apr", value: 150 },
    { month: "May", value: 170 },
    { month: "Jun", value: 190 },
    { month: "Jul", value: 280 },
    { month: "Aug", value: 250 },
    { month: "Sep", value: 160 },
    { month: "Oct", value: 140 },
    { month: "Nov", value: 220 },
    { month: "Dec", value: 240 },
  ];

  const maxValue = Math.max(...chartData.map((d) => d.value));

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Main Table Area */}
        <div className="flex-1 flex gap-4">
          {/* Left Column - Dealers Table */}
          <div className="flex-1 ">
            <div className="bg-[#F8F8F8] rounded-lg shadow-sm border border-gray-200">
              <div className="p-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Dealer</h2>
              </div>

              <div className="overflow-x-auto ">
                <table className="w-full">
                  <thead className="bg-[#EFF4FA]">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Location
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-[#F8F8F8]  divide-y divide-gray-200">
                    {dealers.map((dealer, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {dealer.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {dealer.location}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex px-2 py-1 text-sm font-semibold rounded-full ${
                              dealer.status === "Active"
                                ? " text-[#81C926]"
                                : " text-[#EF3D47]"
                            }`}
                          >
                            {dealer.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Performance Chart */}
            <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-sm text-gray-600 mb-2">Performance:</h3>
                  <div className="text-4xl font-bold text-slate-800">20%</div>
                  <div className="text-sm text-gray-600">Increases monthly</div>
                </div>
               
              </div>

              <div className="relative h-64">
                <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-400">
                  <span>400</span>
                  <span>300</span>
                  <span>200</span>
                  <span>100</span>
                </div>

                <div className="ml-8 h-full flex items-end justify-between gap-2">
                  {chartData.map((data, index) => (
                    <div
                      key={index}
                      className="flex flex-col items-center gap-2 flex-1"
                    >
                      <div className="relative w-full">
                        <div
                          className={`w-full rounded-t ${
                            data.month === "Mar" ? "bg-red-500" : "bg-red-200"
                          }`}
                          style={{
                            height: `${(data.value / maxValue) * 200}px`,
                            minHeight: "20px",
                          }}
                        ></div>
                        {data.month === "Mar" && (
                          <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-white border border-gray-200 px-2 py-1 rounded text-xs font-semibold text-black shadow-2xl">
                            23.8%
                          </div>
                        )}
                      </div>
                      <span className="text-xs text-gray-400">
                        {data.month}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar - User Profile & Documents */}
          <div className="w-100 bg-[#F8F8F8]  border-l border-gray-200 p-6">
            <div className="space-y-6">
              {/* User Profile */}
              <div className="flex items-center gap-4">
                <div className="w-28 h-28 rounded-full overflow-hidden bg-gray-200">
                  <Image
                    src="/AdminPanel/Rectangle 11.png"
                    alt="Profile"
                    width={112} // Width of 28x4 (as 1 unit = 4px)
                    height={112} // Height of 28x4
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-black">Name:</span>
                    <span className="text-sm text-gray-600 font-medium">
                      Jhon Smith
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-black">User Type:</span>
                    <span className="text-sm font-medium text-gray-600">
                      Buyer
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-black">Email:</span>
                    <span className="text-sm font-medium text-gray-600">
                      example@gmail.com
                    </span>
                  </div>
                </div>
              </div>

              {/* Documents */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Documents
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-[#EEEEEE] rounded-lg ">
                    <div className="flex items-center gap-3 ">
                      <svg
                        className="w-5 h-5 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      <span className="text-sm text-gray-700">Documents</span>
                    </div>
                    <button className="p-1 hover:bg-gray-200 rounded">
                      <svg
                        className="w-4 h-4 text-gray-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-[#EEEEEE]">
                    <div className="flex items-center gap-3">
                      <svg
                        className="w-5 h-5 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      <span className="text-sm text-gray-700">Documents</span>
                    </div>
                    <button className="p-1 hover:bg-gray-200 rounded">
                      <svg
                        className="w-4 h-4 text-gray-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
