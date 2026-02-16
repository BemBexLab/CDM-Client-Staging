"use client";
import React, { useState } from "react";
import { Pencil, HelpCircle } from "lucide-react";
import { MdCompare } from "react-icons/md";
import { RxExternalLink } from "react-icons/rx";

type TabKey = "reviews" | "questions" | "comparisons";

interface TabItem {
  key: TabKey;
  label: string;
  icon: (isActive: boolean) => React.ReactElement;
  title: string;
  content: React.ReactNode;
}

const TAB_LIST: TabItem[] = [
  {
    key: "reviews",
    label: "Reviews (0)",
    icon: (isActive) => <Pencil size={22} className={isActive ? "text-white" : "text-[#23232d]"} />,
    title: "User Reviews For 2025 Volkswagen Jetta",
    content: (
      <>
        <div className="bg-[#f4eafc] rounded-xl px-6 py-5 text-center text-[#23232d] text-[15px] mb-4 flex items-center justify-center">
          There are no reviews on this car. Write a review{" "}
          <RxExternalLink size={20} className="ml-1 text-[#7800B0]" />
        </div>
        <button className="flex items-center gap-2 bg-[#7800B0] hover:bg-[#6c00a0] text-white font-medium text-[15px] px-6 py-2 rounded-full shadow transition">
          <Pencil size={18} className="text-white" />
          Write a Reviews
        </button>
      </>
    ),
  },
  {
    key: "questions",
    label: "Questions (0)",
    icon: (isActive) => <HelpCircle size={22} className={isActive ? "text-white" : "text-[#23232d]"} />,
    title: "What Users Have Asked",
    content: (
      <div className="bg-[#f4eafc] rounded-xl px-6 py-5 text-center text-[#23232d] text-[17px] flex items-center justify-center">
        What users have asked{" "}
        <RxExternalLink size={20} className="ml-1 text-[#7800B0]" />
      </div>
    ),
  },
  {
    key: "comparisons",
    label: "Comparisons (0)",
    icon: (isActive) => <MdCompare size={22} className={isActive ? "text-white" : "text-[#23232d]"} />,
    title: "What Users Have Asked",
    content: (
      <div className="bg-[#f4eafc] rounded-xl px-6 py-5 text-center text-[#23232d] text-[17px] flex items-center justify-center">
        What users have asked{" "}
        <RxExternalLink size={20} className="ml-1 text-[#7800B0]" />
      </div>
    ),
  },
];

export default function CarArchiveHero6() {
  const [activeTab, setActiveTab] = useState<TabKey>("reviews");
  const activeObj = TAB_LIST.find(tab => tab.key === activeTab)!;

  return (
    <section className="w-full flex justify-center py-10 px-5 lg:px-30 bg-white">
      <div className="md:flex w-full gap-6 items-start">
        {/* Left Tabs */}
        <div className="md:w-[350px] lg:w-[420px] bg-white rounded-3xl shadow-[0_1px_2px_0_rgba(10,10,40,0.04)] border border-[#eee] overflow-hidden">
          <div className="flex flex-col">
            {TAB_LIST.map((tab, idx) => (
              <button
                key={tab.key}
                type="button"
                className={`flex items-center justify-center gap-2 text-base font-medium h-20 px-7
                  ${activeTab === tab.key
                    ? "text-white bg-[#7800B0]"
                    : "text-[#23232d] bg-white"
                  }
                  ${idx === 0 && "rounded-t-2xl"}
                  ${idx === TAB_LIST.length - 1 && "rounded-b-2xl"}
                  ${idx > 0 && "border-t border-[#eee]"}
                  transition`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.icon(activeTab === tab.key)}
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right Content */}
        <div className="flex-1 min-w-0 max-md:mt-10">
          {/* Title */}
          <div className="text-[22px] md:text-[28px] lg:text-[32px] text-black font-semibold mb-4 mt-2">
            {activeObj.title}
          </div>
          {/* Dynamic content */}
          {activeObj.content}
        </div>
      </div>
    </section>
  );
}
