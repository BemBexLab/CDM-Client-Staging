"use client";
import { Search, ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { getReceivedInvites, acceptInvite } from "@/lib/api";

export default function UserManagement() {
    const [invites, setInvites] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;

        async function load() {
            try {
                const data = await getReceivedInvites();
                if (mounted) setInvites(data || []);
            } catch (e: any) {
                if (mounted) setError(e?.message || 'Failed to load invites');
            } finally {
                if (mounted) setLoading(false);
            }
        }

        load();
        return () => { mounted = false };
    }, []);

    async function handleAccept(inviteId: string) {
        try {
            await acceptInvite(inviteId);
            // mark invite as Accepted locally instead of removing it
            setInvites(prev => prev.map(i => i.id === inviteId ? { ...i, status: 'Accepted' } : i));
            alert('Invite accepted');
        } catch (e: any) {
            alert('Failed to accept invite: ' + (e?.message || e));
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
                    <h2 className="text-lg font-medium text-gray-900">Invites</h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-[#EFF4FA]">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">From</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Message</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Sent</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-[#F8F8F8] divide-y divide-gray-200">
                            {loading && (
                                <tr><td colSpan={4} className="px-6 py-4 text-sm text-gray-500">Loading...</td></tr>
                            )}
                            {!loading && invites.length === 0 && (
                                <tr><td colSpan={4} className="px-6 py-4 text-sm text-gray-500">No invites</td></tr>
                            )}

                            {!loading && invites.map(inv => (
                                <tr key={inv.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{inv.dealer?.name || inv.dealer?.email}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{inv.message || ''}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(inv.createdAt).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <div className="flex items-center space-x-2">
                                            {inv.status && inv.status !== 'Pending' ? (
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${inv.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                                                    {inv.status}
                                                </span>
                                            ) : (
                                                <button onClick={() => handleAccept(inv.id)} className="px-3 py-1.5 bg-green-600 text-white text-xs font-medium rounded-lg hover:bg-green-700 transition-colors">Accept</button>
                                            )}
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