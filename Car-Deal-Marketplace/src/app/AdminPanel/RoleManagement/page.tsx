import { MdEdit } from 'react-icons/md';
import { RiDeleteBin6Fill } from 'react-icons/ri';

export default function DealerManagementDashboard() {
  const dealers = [
    { roles: "Page Name", users: "jhon" },
    { roles: "Page Name", users: "jhon" },
    { roles: "Page Name", users: "jhon" },
    { roles: "Page Name", users: "jhon" },
  ];

  const users = [
    { name: "User Name", role: "Admin" },
    { name: "User Name", role: "Editor" },
    { name: "User Name", role: "Viewer" },
    { name: "User Name", role: "Admin" },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Main Table Area */}
        <div className="flex-1 flex gap-4">
          {/* Left Column - Dealers Table */}
          <div className="flex-1 space-y-5">
            <div className="bg-[#F8F8F8] rounded-lg shadow-sm border border-gray-200">
              <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-900">Dealer</h2>
                <button className="bg-purple-600 text-white px-4 py-2 rounded-lg">
                  Add User
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[#EFF4FA]">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Roles
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Users
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-[#F8F8F8] divide-y divide-gray-200">
                    {dealers.map((dealer, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {dealer.roles}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {dealer.users}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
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

            <div className=" ">

              <div className="overflow-x-auto">
                <table className="w-100 bg-[#F8F8F8] rounded-2xl">
                  <thead className="bg-[#EFF4FA]">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Users
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-[#F8F8F8] divide-y divide-gray-200">
                    {users.map((user, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {user.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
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

          {/* Right Sidebar - User Profile & Permissions */}
          <div className="w-80 bg-[#F8F8F8] border-l border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Permissions
            </h3>
            <div className="space-y-3 grid grid-cols-2 gap-4">
              {Array.from({ length: 12 }, (_, i) => (
                <div key={i} className="flex  gap-2">
                  <input
                    type="checkbox"
                    className="form-checkbox h-4 w-4 accent-[#7800B0]"
                    checked
                  />
                  <span className="text-sm text-gray-700">
                    Permission {i + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
