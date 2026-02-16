"use client";

import { useMemo, useState, useEffect } from "react";
import { Search, ChevronDown } from "lucide-react";
import { RiDeleteBin6Fill } from "react-icons/ri";
import { MdEdit } from "react-icons/md";

type Contact = {
    id: string;
    firstName: string;
    lastName?: string;
    email: string;
    phone?: string;
    message: string;
    createdAt: string;
};

export default function ContactsPage() {
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
    const [showSortDropdown, setShowSortDropdown] = useState(false);

    const filteredContacts = useMemo(() => {
        const term = searchTerm.toLowerCase();
        return contacts
            .filter((contact) => {
                const fullName = `${contact.firstName} ${contact.lastName || ""}`.toLowerCase();
                return (
                    fullName.includes(term) ||
                    contact.email.toLowerCase().includes(term) ||
                    (contact.phone ?? "").includes(term) ||
                    contact.message.toLowerCase().includes(term)
                );
            })
            .sort((a, b) =>
                sortOrder === "newest"
                    ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                    : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            );
    }, [contacts, searchTerm, sortOrder]);

    useEffect(() => {
        async function load() {
            setLoading(true);
            setError(null);
            try {
                const base = process.env.NEXT_PUBLIC_API_URL || '';
                const res = await fetch(`${base}/contacts`, { method: 'GET' });
                if (!res.ok) throw new Error(`Failed to fetch contacts (${res.status})`);
                const json = await res.json();
                // Expect { ok: true, contacts: [...] }
                setContacts(json?.contacts || []);
            } catch (err: unknown) {
                console.error('Failed to load contacts', err);
                const e = err as { message?: unknown } | undefined;
                const message = e && typeof e.message === 'string' ? e.message : String(err);
                setError(message || 'Failed to load contacts');
            } finally {
                setLoading(false);
            }
        }

        load();
    }, []);

    const getFullName = (contact: Contact) => {
        return contact.lastName
            ? `${contact.firstName} ${contact.lastName}`
            : contact.firstName;
    };

    // Editing state
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<Partial<Contact>>({});

    const startEdit = (c: Contact) => {
        setEditingId(c.id);
        setEditForm({
            firstName: c.firstName,
            lastName: c.lastName,
            email: c.email,
            phone: c.phone,
            message: c.message,
        });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditForm({});
    };

    const handleEditChange = (key: keyof Contact, value: string) => {
        setEditForm((s) => ({ ...s, [key]: value }));
    };

    const handleSave = async (id: string) => {
        try {
            const base = process.env.NEXT_PUBLIC_API_URL || '';
            const res = await fetch(`${base}/contacts/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editForm),
            });
            if (!res.ok) throw new Error(`Failed to update (${res.status})`);
            const json = await res.json();
            const updated: Contact = json?.contact;
            setContacts((prev) => prev.map((p) => (p.id === id ? updated : p)));
            cancelEdit();
        } catch (err) {
            console.error('Update failed', err);
            alert('Failed to update contact');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this contact? This action cannot be undone.')) return;
        try {
            const base = process.env.NEXT_PUBLIC_API_URL || '';
            const res = await fetch(`${base}/contacts/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error(`Failed to delete (${res.status})`);
            setContacts((prev) => prev.filter((p) => p.id !== id));
        } catch (err) {
            console.error('Delete failed', err);
            alert('Failed to delete contact');
        }
    };

    return (
        <div className="flex-1 p-4 sm:p-6 bg-white min-h-screen">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">Messages</h1>
                {loading && (
                    <div className="mb-4 text-sm text-gray-600">Loading messages…</div>
                )}
                {error && (
                    <div className="mb-4 p-3 bg-red-50 text-red-700 rounded">{error}</div>
                )}
                {/* Search & Sort */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                    <div className="relative w-full sm:w-96">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-4 h-4" />
                        <input
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search by name, email, phone, or message"
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#7800B0] focus:border-transparent outline-none text-gray-700"
                        />
                    </div>

                    <div className="relative">
                        <button
                            onClick={() => setShowSortDropdown(!showSortDropdown)}
                            className="flex items-center space-x-2 bg-white border border-gray-300 px-4 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            <span>Sort: {sortOrder === "newest" ? "Newest" : "Oldest"}</span>
                            <ChevronDown className="w-4 h-4" />
                        </button>

                        {showSortDropdown && (
                            <div className="absolute right-0 mt-2 w-36 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                                <button
                                    className="block w-full px-4 py-2 text-left text-sm hover:bg-gray-100 text-gray-700"
                                    onClick={() => {
                                        setSortOrder("newest");
                                        setShowSortDropdown(false);
                                    }}
                                >
                                    Newest
                                </button>
                                <button
                                    className="block w-full px-4 py-2 text-left text-sm hover:bg-gray-100 text-gray-700"
                                    onClick={() => {
                                        setSortOrder("oldest");
                                        setShowSortDropdown(false);
                                    }}
                                >
                                    Oldest
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Contacts Table */}
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider sm:px-6">
                                        Name
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider sm:px-6">
                                        Email
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider sm:px-6">
                                        Phone
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider sm:px-6">
                                        Message
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider sm:px-6">
                                        Date
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider sm:px-6">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredContacts.map((contact) => (
                                    <tr key={contact.id} className="hover:bg-gray-50 align-top">
                                        <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900 sm:px-6">
                                            {editingId === contact.id ? (
                                                <input
                                                    value={editForm.firstName ?? ''}
                                                    onChange={(e) => handleEditChange('firstName', e.target.value)}
                                                    className="w-40 px-2 py-1 border rounded"
                                                />
                                            ) : (
                                                getFullName(contact)
                                            )}
                                        </td>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600 sm:px-6">
                                            {editingId === contact.id ? (
                                                <input
                                                    value={editForm.email ?? ''}
                                                    onChange={(e) => handleEditChange('email', e.target.value)}
                                                    className="w-56 px-2 py-1 border rounded"
                                                />
                                            ) : (
                                                contact.email
                                            )}
                                        </td>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600 sm:px-6">
                                            {editingId === contact.id ? (
                                                <input
                                                    value={editForm.phone ?? ''}
                                                    onChange={(e) => handleEditChange('phone', e.target.value)}
                                                    className="w-40 px-2 py-1 border rounded"
                                                />
                                            ) : (
                                                contact.phone || "—"
                                            )}
                                        </td>
                                        <td className="px-4 py-4 text-sm text-gray-600 sm:px-6 max-w-xs break-words">
                                            {editingId === contact.id ? (
                                                <textarea
                                                    value={editForm.message ?? ''}
                                                    onChange={(e) => handleEditChange('message', e.target.value)}
                                                    className="w-full px-2 py-1 border rounded"
                                                />
                                            ) : (
                                                contact.message
                                            )}
                                        </td>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 sm:px-6">
                                            {new Date(contact.createdAt).toLocaleDateString("en-US", {
                                                year: "numeric",
                                                month: "short",
                                                day: "numeric",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })}
                                        </td>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm sm:px-6 flex items-center gap-2">
                                            {editingId === contact.id ? (
                                                <>
                                                    <button
                                                        onClick={() => handleSave(contact.id)}
                                                        className="px-3 py-1 bg-green-600 text-white rounded text-sm"
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        onClick={cancelEdit}
                                                        className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm"
                                                    >
                                                        Cancel
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button
                                                        onClick={() => handleDelete(contact.id)}
                                                        className="p-1.5 text-gray-500 hover:text-red-600 transition-colors"
                                                        title="Delete"
                                                    >
                                                        <RiDeleteBin6Fill className="w-5 h-5" />
                                                    </button>
                                                    <button
                                                        onClick={() => startEdit(contact)}
                                                        className="p-1.5 text-gray-500 hover:text-gray-700 transition-colors"
                                                        title="Edit"
                                                    >
                                                        <MdEdit className="w-5 h-5" />
                                                    </button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {filteredContacts.length === 0 && (
                            <div className="px-6 py-12 text-center text-gray-500">
                                No messages found.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}