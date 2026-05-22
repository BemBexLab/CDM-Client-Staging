"use client"

import { useState } from "react";
import { FiSearch } from "react-icons/fi";
import { BsCalendar2, BsEnvelope, BsMoonFill } from "react-icons/bs";

const iconButtons = [
  { icon: (<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M0.771973 7.38013H18.6962" stroke="#7800B0" strokeWidth="1.35759" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M14.1966 10.9148H14.2058" stroke="#7800B0" strokeWidth="1.35759" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M9.73398 10.9148H9.74333" stroke="#7800B0" strokeWidth="1.35759" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M5.26232 10.9148H5.27163" stroke="#7800B0" strokeWidth="1.35759" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M14.1966 14.4323H14.2058" stroke="#7800B0" strokeWidth="1.35759" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M9.73398 14.4323H9.74333" stroke="#7800B0" strokeWidth="1.35759" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M5.26232 14.4323H5.27163" stroke="#7800B0" strokeWidth="1.35759" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M13.7958 0.678799V3.65716" stroke="#7800B0" strokeWidth="1.35759" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M5.67225 0.678799V3.65716" stroke="#7800B0" strokeWidth="1.35759" strokeLinecap="round" strokeLinejoin="round"/>
  <path fillRule="evenodd" clipRule="evenodd" d="M13.9916 2.10806H5.47663C2.52342 2.10806 0.678833 3.58869 0.678833 6.3103V14.5008C0.678833 17.2652 2.52342 18.7801 5.47663 18.7801H13.9823C16.9448 18.7801 18.7801 17.2909 18.7801 14.5693V6.3103C18.7894 3.58869 16.9541 2.10806 13.9916 2.10806Z" stroke="#7800B0" strokeWidth="1.35759" strokeLinecap="round" strokeLinejoin="round"/>
</svg>), key: "calendar" },
  { icon: (<svg xmlns="http://www.w3.org/2000/svg" width="29" height="29" viewBox="0 0 29 29" fill="none">
  <path d="M20.5697 11.7999L16.0873 15.4089C15.2391 16.074 14.0499 16.074 13.2016 15.4089L8.68066 11.7999" stroke="#7800B0" strokeWidth="1.35759" strokeLinecap="round" strokeLinejoin="round"/>
  <path fillRule="evenodd" clipRule="evenodd" d="M9.66183 5.95582H19.5694C20.998 5.97185 22.3576 6.57577 23.3318 7.62693C24.306 8.6781 24.8095 10.0848 24.7253 11.5193V18.3793C24.8095 19.8139 24.306 21.2205 23.3318 22.2717C22.3576 23.3229 20.998 23.9268 19.5694 23.9428H9.66183C6.59336 23.9428 4.52527 21.4465 4.52527 18.3793V11.5193C4.52527 8.45213 6.59336 5.95582 9.66183 5.95582Z" stroke="#7800B0" strokeWidth="1.35759" strokeLinecap="round" strokeLinejoin="round"/>
</svg>), key: "mail" },
  { icon: (<svg width="29" height="29" viewBox="0 0 29 29" fill="none" xmlns="http://www.w3.org/2000/svg">
<path fillRule="evenodd" clipRule="evenodd" d="M6.33628 16.4526V16.2142C6.36878 15.5088 6.57882 14.8255 6.94476 14.2344C7.55385 13.5245 7.9708 12.6544 8.15188 11.7156C8.15188 10.9901 8.15188 10.2541 8.21077 9.52854C8.515 6.0354 11.7242 3.62026 14.8942 3.62026H14.9727C18.1427 3.62026 21.3518 6.0354 21.6659 9.52854C21.7247 10.2541 21.6659 10.9901 21.7149 11.7156C21.8984 12.6566 22.315 13.5293 22.9221 14.2448C23.2907 14.8306 23.5011 15.5116 23.5305 16.2142V16.4423C23.5525 17.3898 23.2492 18.3139 22.6767 19.044C21.9203 19.8976 20.8937 20.4287 19.7914 20.5366C16.5591 20.9098 13.2979 20.9098 10.0656 20.5366C8.96458 20.424 7.93951 19.8937 7.18029 19.044C6.61665 18.3134 6.31748 17.3949 6.33628 16.4526Z" stroke="#7800B0" strokeWidth="1.35759" strokeLinecap="round" strokeLinejoin="round"/>
<g clipPath="url(#clip0_1_498)">
<circle cx="21.269" cy="7.69304" r="6.78797" fill="#7800B0" stroke="#E9DDEF" strokeWidth="1.81013"/>
<path d="M21.8229 10.6203C21.7746 10.6203 21.7312 10.6034 21.6926 10.5696C21.6588 10.5358 21.6419 10.4923 21.6419 10.4392V9.62107H19.3901C19.3418 9.62107 19.2984 9.60417 19.2598 9.57038C19.226 9.53659 19.2091 9.49315 19.2091 9.44005V8.75221C19.2091 8.70876 19.2163 8.67015 19.2308 8.63636C19.2501 8.59774 19.2694 8.56154 19.2887 8.52775L21.3957 5.67499C21.4585 5.59293 21.5478 5.5519 21.6636 5.5519H22.7135C22.7666 5.5519 22.81 5.5688 22.8438 5.60259C22.8824 5.63637 22.9017 5.67982 22.9017 5.73291V8.54223H23.5389C23.5968 8.54223 23.6427 8.56154 23.6765 8.60016C23.7103 8.63394 23.7272 8.67497 23.7272 8.72324V9.44005C23.7272 9.49315 23.7078 9.53659 23.6692 9.57038C23.6354 9.60417 23.5944 9.62107 23.5461 9.62107H22.9017V10.4392C22.9017 10.4923 22.8824 10.5358 22.8438 10.5696C22.81 10.6034 22.7666 10.6203 22.7135 10.6203H21.8229ZM20.4544 8.59291H21.6709V6.88416L20.4544 8.59291Z" fill="white"/>
</g>
<path d="M12.6709 23.5316C13.1404 24.0256 13.8299 24.3453 14.5867 24.4199C15.3436 24.4946 16.1054 24.3181 16.7036 23.9294C16.8875 23.8145 17.053 23.6808 17.1962 23.5316" stroke="#7800B0" strokeWidth="1.35759" strokeLinecap="round" strokeLinejoin="round"/>
<defs>
<clipPath id="clip0_1_498">
<rect width="15.3861" height="15.3861" fill="white" transform="translate(13.5759 1.90735e-06)"/>
</clipPath>
</defs>
</svg>), key: "moon" },
];

export default function DashTopbar_01() {
  const [search, setSearch] = useState("");
  const [active, setActive] = useState<string | null>(null);

  return (
    <header
      className="w-full flex items-center justify-between px-16 py-3 bg-[#F5F5F5] border-b border-gray-100"
      style={{ fontFamily: "'Inter', sans-serif", minHeight: "60px" }}
    >
      {/* Left — Title */}
      <h1 className="text-3xl font-semibold text-gray-900 tracking-tight leading-none">
        Dashboard
      </h1>

      {/* Center — Search */}
      <div className="flex-1 max-w-2xl mx-8">
        <div className="flex items-center gap-2 bg-white rounded-full px-4 py-2">
          <FiSearch size={14} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent text-sm text-gray-600 placeholder-gray-400 outline-none w-full"
          />
        </div>
      </div>

      {/* Right — Icon buttons + Avatar */}
      <div className="flex items-center gap-3">
        {/* Icon button group */}
        <div className="flex items-center gap-2 pr-10">
          {iconButtons.map(({ icon, key }) => (
            <button
              key={key}
              onClick={() => setActive(active === key ? null : key)}
              className={`flex h-9 w-9 items-center justify-center rounded-[10px] border transition-all duration-150 cursor-pointer
                ${
                  active === key
                    ? "border-[#C78AF8] bg-[#F6EEFF] text-[#7800B0]"
                    : "border-[#E9C9FF] bg-[#FFF8FF] text-[#7800B0] hover:bg-[#F6EEFF]"
                }`}
            >
              {icon}
            </button>
          ))}
        </div>

        {/* Avatar + greeting */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full overflow-hidden bg-gray-300 shrink-0">
            <img
              src="https://i.pravatar.cc/150?img=52"
              alt="David"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="text-sm text-gray-500 whitespace-nowrap">
            Hello,{" "}
            <span className="font-semibold text-gray-800">David</span>
          </span>
        </div>
      </div>
    </header>
  );
}
