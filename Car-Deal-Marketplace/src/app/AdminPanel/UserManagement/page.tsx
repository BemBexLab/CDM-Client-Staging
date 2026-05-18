"use client";
import { useEffect, useState, useMemo } from "react";
import { Search, ChevronDown } from "lucide-react";
import { MdEdit } from "react-icons/md";
import { RiDeleteBin6Fill } from "react-icons/ri";
import { getAdminUsers, getAdminUsersCount, deleteAdminUser, changeAdminUserRole, updateAdminUser } from "@/lib/api";

export default function UserManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [counts, setCounts] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [openRoleMenuId, setOpenRoleMenuId] = useState<string | null>(null);
  const [editingRoleValue, setEditingRoleValue] = useState<string | null>(null);
  const [savingRoleId, setSavingRoleId] = useState<string | null>(null);
  const [editingFakePhoneValue, setEditingFakePhoneValue] = useState<string | null>(null);
  const [editingBrokerLimitValue, setEditingBrokerLimitValue] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<string>('');

  useEffect(() => {
    let mounted = true;
    async function loadUsers() {
      setLoading(true);
      try {
        const [u, c] = await Promise.all([getAdminUsers(), getAdminUsersCount()]);
        if (!mounted) return;
        setUsers(u || []);
        setCounts(c || {});
      } catch (err: any) {
        console.error("Failed to load admin users:", err);
        alert("Failed to load users: " + (err.message || err));
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadUsers();
    return () => {
      mounted = false;
    };
  }, []);

  // Exposed loader so other actions (delete) can refresh the list
  async function reloadUsers() {
    setLoading(true);
    try {
      const [u, c] = await Promise.all([getAdminUsers(), getAdminUsersCount()]);
      setUsers(u || []);
      setCounts(c || {});
    } catch (err: any) {
      console.error("Failed to reload admin users:", err);
    } finally {
      setLoading(false);
    }
  }

  const filteredUsers = useMemo(() => {
    const q = (searchQuery || '').trim().toLowerCase();
    return users.filter((u) => {
      // role filter (empty = all)
      if (roleFilter) {
        const role = (u.role || '').toString().toUpperCase();
        if (roleFilter === 'BUYER' && role !== 'BUYER') return false;
        if (roleFilter === 'SELLER' && role !== 'SELLER') return false;
      }
      if (!q) return true;
      const name = (u.name || u.fullName || '').toString().toLowerCase();
      const email = (u.email || '').toString().toLowerCase();
      const id = (u.id || '').toString().toLowerCase();
      return name.includes(q) || email.includes(q) || id.includes(q);
    });
  }, [users, searchQuery, roleFilter]);

  // Show backend `fakePhone` for sellers and brokers; buyers show '_'.
  function getFakePhone(u: any) {
    const role = (u.role || '').toString().toUpperCase();
    if (role !== 'SELLER' && role !== 'BROKER') return '_';
    return u && (u.fakePhone ?? u.phone ?? '_');
  }

  function getBrokerLimit(u: any) {
    const role = (u.role || '').toString().toUpperCase();
    if (role !== 'BROKER') return '_';
    return u?.brokerListingLimit ?? u?.broker_listing_limit ?? 5;
  }

  return (
    <div className="flex-1 p-6">
      <div className="flex items-center justify-between gap-5 mb-6">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-700 w-4 h-4" />
          <input
            placeholder="Search by name or email"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 text-black w-full  border-2 border-[#EEEEEE] bg-[#F8F8F8] p-2 rounded-xl"
          />
        </div>

        {/* <div className="flex items-center space-x-2">
          <span className="text-sm text-black font-bold whitespace-nowrap">Filter</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="border rounded p-2 bg-white text-sm"
          >
            <option value="">All</option>
            <option value="BUYER">Buyer</option>
            <option value="SELLER">Seller</option>
          </select>
        </div> */}
      </div>

      {/* <div className="mb-6">
        <h2 className="text-lg font-medium text-gray-900">User Overview</h2>
        <div className="mt-3 flex gap-4">
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="text-sm text-gray-500">Sellers</div>
            <div className="text-2xl font-bold">{counts ? counts.sellers ?? 0 : "—"}</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="text-sm text-gray-500">Buyers</div>
            <div className="text-2xl font-bold">{counts ? counts.buyers ?? 0 : "—"}</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="text-sm text-gray-500">Admins</div>
            <div className="text-2xl font-bold">{counts ? counts.admins ?? 0 : "—"}</div>
          </div>
        </div>
      </div> */}

      <div className="bg-[#F8F8F8] rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">User List</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#EFF4FA]">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Tracking Phone</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Broker Limit</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Role</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Joined</th>
                {/* <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Status</th> */}
                <th className="px-6 py-3 text-left text-xs font-bold text-[#8F9BB3] uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-[#F8F8F8] divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center">Loading...</td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center">No users found.</td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{u.name || u.fullName || u.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{u.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {openRoleMenuId === u.id ? (
                        // When editing this row, show an input for sellers (or when selecting SELLER in the role select)
                        ((editingRoleValue ?? (u.role || '').toString().toUpperCase()) === 'SELLER') ? (
                          <input
                            className="border rounded p-1 text-sm bg-white w-48"
                            value={editingFakePhoneValue ?? (u.fakePhone ?? u.phone ?? '')}
                            onChange={(e) => setEditingFakePhoneValue(String(e.target.value || ''))}
                            placeholder="Enter fake phone"
                          />
                        ) : (
                          <span className="text-sm text-gray-500">_</span>
                        )
                      ) : (
                        getFakePhone(u)
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {openRoleMenuId === u.id ? (
                        ((editingRoleValue ?? (u.role || '').toString().toUpperCase()) === 'BROKER') ? (
                          <input
                            className="border rounded p-1 text-sm bg-white w-28"
                            type="number"
                            min="0"
                            value={editingBrokerLimitValue ?? String(u.brokerListingLimit ?? u.broker_listing_limit ?? 5)}
                            onChange={(e) => setEditingBrokerLimitValue(String(e.target.value || ''))}
                            placeholder="Limit"
                          />
                        ) : (
                          <span className="text-sm text-gray-500">_</span>
                        )
                      ) : (
                        getBrokerLimit(u)
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {openRoleMenuId === u.id ? (
                        String(u.role).toUpperCase() === 'ADMIN' ? (
                          <span className="text-sm text-gray-500">ADMIN</span>
                        ) : (
                          <select
                            className="border rounded p-1 text-sm bg-white"
                            value={editingRoleValue ?? (u.role || '').toString().toUpperCase()}
                            onChange={(e) => setEditingRoleValue(String(e.target.value || '').toUpperCase())}
                          >
                            <option value="BUYER">Buyer</option>
                            <option value="SELLER">Dealer</option>
                            <option value="BROKER">Broker</option>
                          </select>
                        )
                      ) : (
                        u.role
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</td>
                    {/* <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-sm font-semibold rounded-full ${u.isDealer ? 'text-[#81C926]' : 'text-[#FF5733]'}`}>
                        {u.isDealer ? 'Dealer' : 'User'}
                      </span>
                    </td> */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center space-x-2">
                        {openRoleMenuId === u.id ? (
                          <>
                            <button
                              className="px-3 py-1 bg-[#7800B0] text-white rounded text-sm"
                              disabled={savingRoleId === u.id}
                              onClick={async () => {
                                // Save role and/or fakePhone
                                const newRole = editingRoleValue ?? (u.role || '').toString().toUpperCase();
                                const oldRole = (u.role || '').toString().toUpperCase();
                                const newFakePhone = editingFakePhoneValue ?? (u.fakePhone ?? u.phone ?? null);
                                const newBrokerLimitRaw = editingBrokerLimitValue ?? String(u.brokerListingLimit ?? u.broker_listing_limit ?? 5);
                                const newBrokerLimit = parseInt(newBrokerLimitRaw, 10);
                                const currentBrokerLimit = Number(u.brokerListingLimit ?? u.broker_listing_limit ?? 5);

                                // If role unchanged: only update fakePhone for sellers/brokers
                                if (newRole === oldRole) {
                                  if (newRole === 'BROKER') {
                                    const payload: any = {};
                                    if (newFakePhone !== (u.fakePhone ?? u.phone ?? null)) payload.fakePhone = newFakePhone || null;
                                    if (Number.isFinite(newBrokerLimit) && newBrokerLimit >= 0 && newBrokerLimit !== currentBrokerLimit) {
                                      payload.brokerListingLimit = newBrokerLimit;
                                    }

                                    if (Object.keys(payload).length === 0) {
                                      setOpenRoleMenuId(null);
                                      setEditingRoleValue(null);
                                      setEditingFakePhoneValue(null);
                                      setEditingBrokerLimitValue(null);
                                      return;
                                    }

                                    setSavingRoleId(u.id);
                                    try {
                                      if (!payload.fakePhone) payload.fakePhone = newFakePhone || null;
                                      if (payload.brokerListingLimit === undefined) payload.brokerListingLimit = Number.isFinite(newBrokerLimit) && newBrokerLimit >= 0 ? newBrokerLimit : currentBrokerLimit;
                                      await updateAdminUser(u.id, payload);
                                      await reloadUsers();
                                      alert('Broker updated');
                                    } catch (err: any) {
                                      console.error('Failed to update broker:', err);
                                      alert('Failed to update broker: ' + (err.message || err));
                                    } finally {
                                      setSavingRoleId(null);
                                      setOpenRoleMenuId(null);
                                      setEditingRoleValue(null);
                                      setEditingFakePhoneValue(null);
                                      setEditingBrokerLimitValue(null);
                                    }
                                  } else if ((newRole === 'SELLER') && newFakePhone !== (u.fakePhone ?? u.phone ?? null)) {
                                    setSavingRoleId(u.id);
                                    try {
                                      await updateAdminUser(u.id, { fakePhone: newFakePhone || null });
                                      await reloadUsers();
                                      alert('Phone updated');
                                    } catch (err: any) {
                                      console.error('Failed to update phone:', err);
                                      alert('Failed to update phone: ' + (err.message || err));
                                    } finally {
                                      setSavingRoleId(null);
                                      setOpenRoleMenuId(null);
                                      setEditingRoleValue(null);
                                      setEditingFakePhoneValue(null);
                                      setEditingBrokerLimitValue(null);
                                    }
                                  } else {
                                    setOpenRoleMenuId(null);
                                    setEditingRoleValue(null);
                                    setEditingFakePhoneValue(null);
                                    setEditingBrokerLimitValue(null);
                                  }
                                  return;
                                }

                                const confirmed = window.confirm(
                                  `Change role of ${u.email || u.name || u.id} to ${newRole}? This will move their record.`
                                );
                                if (!confirmed) return;
                                setSavingRoleId(u.id);
                                try {
                                  await changeAdminUserRole(u.id, newRole);
                                  // If promoted to SELLER or BROKER, persist provided fakePhone
                                  if ((newRole === 'SELLER' || newRole === 'BROKER') && newFakePhone) {
                                    try {
                                      const payload: any = { fakePhone: newFakePhone || null };
                                      if (newRole === 'BROKER') payload.brokerListingLimit = Number.isFinite(newBrokerLimit) && newBrokerLimit >= 0 ? newBrokerLimit : 5;
                                      await updateAdminUser(u.id, payload);
                                    } catch (e) {
                                      console.error('Failed to set fakePhone after role change:', e);
                                    }
                                  } else if (newRole === 'BROKER') {
                                    try {
                                      await updateAdminUser(u.id, { brokerListingLimit: Number.isFinite(newBrokerLimit) && newBrokerLimit >= 0 ? newBrokerLimit : 5 });
                                    } catch (e) {
                                      console.error('Failed to set brokerListingLimit after role change:', e);
                                    }
                                  }
                                  await reloadUsers();
                                  alert('Role updated');
                                } catch (err: any) {
                                  console.error('Failed to change role:', err);
                                  alert('Failed to change role: ' + (err.message || err));
                                } finally {
                                  setSavingRoleId(null);
                                  setOpenRoleMenuId(null);
                                  setEditingRoleValue(null);
                                  setEditingFakePhoneValue(null);
                                  setEditingBrokerLimitValue(null);
                                }
                              }}
                            >
                              {savingRoleId === u.id ? 'Saving...' : 'Save'}
                            </button>

                            <button
                              className="px-3 py-1 border rounded text-sm"
                              onClick={() => {
                                // Cancel
                                setOpenRoleMenuId(null);
                                setEditingRoleValue(null);
                                setEditingFakePhoneValue(null);
                                setEditingBrokerLimitValue(null);
                              }}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              className="p-1"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (String(u.role).toUpperCase() === 'ADMIN') {
                                  alert('Cannot change admin role');
                                  return;
                                }
                                const opening = openRoleMenuId !== u.id;
                                if (opening) {
                                  setEditingRoleValue((u.role || '').toString().toUpperCase());
                                  setEditingFakePhoneValue(u.fakePhone ?? u.phone ?? '');
                                  setEditingBrokerLimitValue(String(u.brokerListingLimit ?? u.broker_listing_limit ?? 5));
                                  setOpenRoleMenuId(u.id);
                                } else {
                                  setEditingRoleValue(null);
                                  setEditingFakePhoneValue(null);
                                  setEditingBrokerLimitValue(null);
                                  setOpenRoleMenuId(null);
                                }
                              }}
                            >
                              <MdEdit className="w-6 h-6 text-[#444444] hover:text-gray-400" />
                            </button>

                            <button
                              className="p-1"
                              onClick={async () => {
                                const confirmed = window.confirm(
                                  `Delete user ${u.email || u.name || u.id}? This action cannot be undone.`
                                );
                                if (!confirmed) return;
                                try {
                                  await deleteAdminUser(u.id);
                                  await reloadUsers();
                                  alert("User deleted");
                                } catch (err: any) {
                                  console.error("Failed to delete user:", err);
                                  alert("Failed to delete user: " + (err.message || err));
                                }
                              }}
                            >
                              <RiDeleteBin6Fill className="w-6 h-6 text-[#444444] hover:text-red-600" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
