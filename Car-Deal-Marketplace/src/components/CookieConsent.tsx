"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";

const STORAGE_KEY = "cookie_consent_v1";

type Category = {
    id: string;
    title: string;
    description: string;
    required?: boolean;
    enabled: boolean;
    expanded?: boolean;
};

const DEFAULT_CATEGORIES: Category[] = [
    {
        id: "necessary",
        title: "Strictly Necessary Cookies",
        description:
            "These cookies are essential for the website to function and cannot be switched off. They are usually only set in response to actions you make which amount to a request for services.",
        required: true,
        enabled: true,
    },
    {
        id: "functional",
        title: "Functional Cookies",
        description:
            "Functional cookies enable enhanced site functionality such as remembering your preferences and choices.",
        enabled: false,
    },
    {
        id: "performance",
        title: "Performance Cookies",
        description:
            "Performance cookies allow us to collect analytics to help improve the site and measure how users interact with content.",
        enabled: true,
    },
    {
        id: "targeting",
        title: "Targeting Cookies",
        description:
            "Targeting cookies are used to deliver advertisements more relevant to you and your interests.",
        enabled: false,
    },
    {
        id: "social",
        title: "Social Media Cookies",
        description:
            "Social media cookies let you share content from our site on social networks and track that engagement.",
        enabled: false,
    },
];

export default function CookieConsent(): JSX.Element | null {
    const [visible, setVisible] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);

    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (!saved) {
                const timer = setTimeout(() => setVisible(true), 500);
                return () => clearTimeout(timer);
            }
        } catch (e) {
            // ignore
        }
    }, []);

    function openSettings() {
        try {
            const savedStr = localStorage.getItem(STORAGE_KEY);
            if (savedStr) {
                const parsed = JSON.parse(savedStr as string);
                const savedSettings = parsed?.settings;
                setCategories((prev) =>
                    prev.map((cat) => {
                        if (savedSettings) {
                            if (savedSettings[cat.id] !== undefined) {
                                return { ...cat, enabled: !!savedSettings[cat.id] };
                            }
                            // keep backwards compatibility with older shape
                            if (cat.id === "performance" && savedSettings.analytics !== undefined) {
                                return { ...cat, enabled: !!savedSettings.analytics };
                            }
                            if (cat.id === "targeting" && savedSettings.marketing !== undefined) {
                                return { ...cat, enabled: !!savedSettings.marketing };
                            }
                        }
                        return cat;
                    })
                );
            } else {
                setCategories(DEFAULT_CATEGORIES);
            }
        } catch (e) {
            setCategories(DEFAULT_CATEGORIES);
        }
        setShowSettings(true);
    }

    function acceptAll() {
        try {
            const settings: Record<string, boolean> = {};
            categories.forEach((c) => (settings[c.id] = true));
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ status: "accepted", settings }));
        } catch (e) { }
        setVisible(false);
        setShowSettings(false);
    }

    function rejectAll() {
        try {
            const settings: Record<string, boolean> = {};
            categories.forEach((c) => (settings[c.id] = !!c.required));
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ status: "rejected", settings }));
        } catch (e) { }
        setVisible(false);
        setShowSettings(false);
    }

    function confirmChoices() {
        try {
            const settings: Record<string, boolean> = {};
            categories.forEach((c) => (settings[c.id] = !!c.enabled));
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ status: "custom", settings }));
        } catch (e) { }
        setVisible(false);
        setShowSettings(false);
    }

    function toggleCategory(id: string) {
        setCategories((prev) => prev.map((c) => (c.id === id && !c.required ? { ...c, enabled: !c.enabled } : c)));
    }

    function toggleExpand(id: string) {
        setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, expanded: !c.expanded } : c)));
    }

    if (!visible) return null;

    return (
        <>
            <div className="fixed inset-0 z-40" aria-hidden={!visible} />

            <div
                role="dialog"
                aria-label="Cookie consent"
                className="fixed bottom-4 left-1/2 z-50 transform -translate-x-1/2 w-[calc(100%-2rem)] max-w-6xl bg-white shadow-lg rounded-lg p-4 sm:p-6 flex flex-col sm:flex-row items-start gap-4 sm:gap-6"
            >
                <div className="flex-1 text-sm text-gray-700">
                    <p className="mb-2 font-semibold">We want to maximize your website experience by showing you information and offers that we think you will enjoy.</p>
                    <p className="text-xs mb-2">
                        We use cookies, pixels, and other tracking technologies to personalize content and analyze how our sites are used so we can deliver what matters to you. For more information, review our <a href="/privacy" className="underline text-blue-600">Privacy Policy</a>.
                    </p>
                    {/* <a href="#" className="text-xs underline mt-2 inline-block text-gray-900">Do Not Sell or Share My Personal Information</a> */}
                </div>

                <div className="flex w-full sm:w-auto flex-col sm:flex-col md:flex-row items-stretch sm:items-end gap-3">
                    <button onClick={openSettings} className="w-full sm:w-auto px-4 py-2 border border-gray-800 rounded-full text-gray-800 text-sm bg-white hover:bg-[#7800B0] hover:text-white transition-colors duration-300 cursor-pointer">COOKIES SETTINGS</button>
                    <button onClick={acceptAll} className="w-full sm:w-auto px-6 py-2 rounded-full bg-[#7800B0] text-white text-sm hover:bg-transparent border border-[#7800B0] hover:border-gray-800 hover:text-gray-800 transition-colors duration-300 cursor-pointer">ACCEPT</button>
                </div>

                <button onClick={() => setVisible(false)} className="absolute top-0 sm:top-2 right-3 text-gray-500 hover:text-gray-700 text-xl cursor-pointer" aria-label="Close">×</button>
            </div>

            {showSettings && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-0 sm:px-4">
                    <div className="absolute inset-0 bg-black opacity-40" onClick={() => setShowSettings(false)} />

                    <div className="relative z-50 bg-white  w-full max-w-xl h-[90vh] sm:h-[80vh] overflow-auto shadow-lg">
                        <button onClick={() => setShowSettings(false)} className="absolute top-2 right-3 text-gray-500 hover:text-gray-700 z-10 text-2xl cursor-pointer" aria-label="Close">×</button>
                        <div className="p-4 sm:p-6 border-b  items-start justify-between gap-4">
                            <div className="flex  gap-4 flex-1 min-w-0">
                                
                                <div>
                                    <h2 className="text-md font-bold text-gray-800">Privacy Preference Center</h2>
                                    <p className="text-xs text-gray-600 mt-2">When you visit any website, it may store or retrieve information on your browser, mostly in the form of cookies. This information might be about your preferences or your device and is mostly used to make the site work as you expect it to.</p>
                                    {/* <a href="#" className="text-sm underline mt-2 inline-block">More information</a> */}
                                </div>
                            </div>

                            <div className="flex items-center gap-3 sm:flex-none mt-2">
                                <button onClick={acceptAll} className="px-4 py-2 rounded-full hover:bg-[#7800B0]/10 bg-white text-[#7800B0] border-2 border-[#7800B0] whitespace-nowrap cursor-pointer">Allow all</button>
                                {/* <button onClick={() => setShowSettings(false)} className="text-gray-500 whitespace-nowrap">Close</button> */}
                            </div>
                        </div>

                        <div className="p-4 sm:p-6">
                            <h3 className="text-md font-bold text-gray-800 mb-4">Manage cookie preferences</h3>

                            <div className="space-y-3">
                                {categories.map((cat) => (
                                    <div key={cat.id} className="border rounded">
                                        <div className="p-2 flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => toggleExpand(cat.id)} aria-expanded={!!cat.expanded} className="w-8 h-8 flex items-center justify-center border rounded border-gray-400 text-gray-400 cursor-pointer">{cat.expanded ? '-' : '+'}</button>
                                                <div>
                                                    <div className="font-semibold text-gray-800">{cat.title}</div>
                                                    <div className="text-xs text-gray-500">{cat.required ? 'Always active' : 'Optional'}</div>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="flex items-center cursor-pointer select-none">
                                                    <div className={`${cat.enabled ? 'bg-[#7800B0]' : 'bg-gray-200'} w-11 h-6 rounded-full relative transition-colors`}>
                                                        <span className={`${cat.enabled ? 'translate-x-5' : 'translate-x-0'} block w-5 h-5 bg-white rounded-full transform transition-transform absolute top-0.5 left-0.5`} />
                                                    </div>
                                                    <input
                                                        type="checkbox"
                                                        className="sr-only"
                                                        checked={cat.enabled}
                                                        disabled={cat.required}
                                                        onChange={() => toggleCategory(cat.id)}
                                                    />
                                                </label>
                                            </div>
                                        </div>

                                        {cat.expanded && <div className="p-4 text-sm text-gray-600 border-t">{cat.description}</div>}
                                    </div>
                                ))}
                            </div>

                            <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                                <button onClick={rejectAll} className="w-full sm:w-auto px-4 py-2 border rounded text-gray-800 hover:bg-black/20 cursor-pointer">Reject all</button>
                                <div className="flex-1" />
                                <button onClick={confirmChoices} className="w-full sm:w-auto px-6 py-2 bg-[#7800B0] hover:bg-[#7800B0]/90 text-white rounded cursor-pointer">Confirm my choices</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
