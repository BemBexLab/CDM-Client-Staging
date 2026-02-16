"use client";
import { Search, ChevronDown } from "lucide-react";
import { MdEdit } from "react-icons/md";
import { RiDeleteBin6Fill } from "react-icons/ri";
import { useEffect, useState, useRef } from "react";
import { getUsersByRole, createInvite, getSentInvites } from "@/lib/api";

export default function UserManagement() {
  // Demo fallback data (used if API call fails / unauthorized)
  const demoUsers = [
    { id: "1", name: "Ali Khan", email: "alikhan@bembexlab.com", role: "Admin", createdAt: "2025-01-15" },
    { id: "2", name: "Gulam Ahmed", email: "gulam@example.com", role: "Seller", createdAt: "2025-02-10" },
    { id: "3", name: "Freelancer At Work", email: "freelancer@example.com", role: "Buyer", createdAt: "2025-03-22" },
    { id: "4", name: "Ahmed Raza", email: "ahmed@example.com", role: "Admin", createdAt: "2024-11-05" },
  ];

  const [users, setUsers] = useState<typeof demoUsers>([]);
  const [sentInvitesMap, setSentInvitesMap] = useState<Record<string, { id: string; status: string }>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pollingRef = useRef<number | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadUsers() {
      try {
        const buyers = await getUsersByRole('BUYER');
        if (mounted) {
          setUsers((buyers || []).map((u: any) => ({ id: u.id, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt })));
          setLoading(false);
        }
      } catch (err: any) {
        // Fallback to demo data filtered to buyers
        const fallback = demoUsers.filter(u => String(u.role).toUpperCase() === 'BUYER');
        if (mounted) {
          setUsers(fallback);
          setError(err?.message || 'Failed to load users');
          setLoading(false);
        }
      }
    }

    async function loadSent() {
      try {
        const sent = await getSentInvites();
        // build map buyerId -> { id, status }
        const map: Record<string, { id: string; status: string }> = {};
        (sent || []).forEach((inv: any) => {
          if (inv.buyerId) map[inv.buyerId] = { id: inv.id, status: inv.status };
        });
        if (mounted) setSentInvitesMap(map);
      } catch (e) {
        // ignore; seller may not be authenticated
      }
    }

    loadUsers();
    loadSent();
    // poll sent invites every 10s
    pollingRef.current = window.setInterval(() => { if (mounted) loadSent(); }, 10000);
    return () => { mounted = false };
  }, []);

  // cleanup interval on unmount
  useEffect(() => {
    return () => { if (pollingRef.current) window.clearInterval(pollingRef.current); };
  }, []);

  async function handleInvite(buyerId: string) {
    try {
      const invite = await createInvite(buyerId);
      // mark pending locally
      setSentInvitesMap(prev => ({ ...prev, [buyerId]: { id: invite.id, status: invite.status } }));
      alert('Invite sent');
    } catch (e: any) {
      alert('Failed to send invite: ' + (e?.message || e));
    }
  }

  return (
    <div className="flex-1 p-6">
      <div className="flex items-center justify-between gap-5 mb-6">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-700 w-4 h-4" />
          <input
            placeholder="Search"
            className="pl-10 text-black w-full border-2 border-[#EEEEEE] bg-[#F8F8F8] p-2 rounded-xl"
            disabled
          />
        </div>

        <div className="flex items-center space-x-2">
          <button className="flex items-center space-x-2 bg-transparent" disabled>
            <span className="text-sm text-black font-bold whitespace-nowrap">Sort by</span>
            <ChevronDown className="w-4 h-4 text-black font-bold" />
          </button>
        </div>
      </div>

      <div className="bg-[#F8F8F8] rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">User List</h2>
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
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Joined
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-[#F8F8F8] divide-y divide-gray-200">
              {loading && (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-sm text-gray-500">Loading...</td>
                </tr>
              )}

              {!loading && users.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-sm text-gray-500">No buyer users found.</td>
                </tr>
              )}

              {!loading && users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{u.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{u.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{u.role}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : ''}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {sentInvitesMap[u.id] ? (
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${sentInvitesMap[u.id].status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                        {sentInvitesMap[u.id].status}
                      </span>
                    ) : (
                      <button onClick={() => handleInvite(u.id)} className="px-4 py-1.5 bg-[#7800B0] text-white text-xs font-medium rounded-lg hover:bg-[#7800B0]/80 transition-colors">Invite</button>
                    )}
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