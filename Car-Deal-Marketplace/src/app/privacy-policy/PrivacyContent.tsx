"use client";
import React from "react";
import { FaPhoneAlt } from "react-icons/fa";
import { FaLocationDot } from "react-icons/fa6";
import { MdEmail } from "react-icons/md";
import { useSidebarSectionNavigation } from "@/components/legal/useSidebarSectionNavigation";

const sections = [
  { id: "information-we-collect", title: "Information We Collect" },
  { id: "how-we-use", title: "How We Use Your Information" },
  { id: "sharing-information", title: "Sharing of Information" },
  { id: "cookies-tracking", title: "Cookies & Tracking" },
  { id: "lead-submission", title: "Lead Submission" },
  { id: "data-security", title: "Data Security" },
  { id: "your-rights", title: "Your Rights" },
  { id: "data-retention", title: "Data Retention" },
  { id: "childrens-privacy", title: "Children's Privacy" },
  { id: "changes", title: "Changes" },
  { id: "startup-disclaimer", title: "Startup Disclaimer" },
  { id: "contact-us", title: "Contact Us" },
];

const PrivacyContent = () => {
  const { activeTab, activeIndex, handleSectionClick } =
    useSidebarSectionNavigation(sections);

  return (
    <div className="font-sans mx-auto max-w-7xl bg-white px-4 py-12 sm:px-6 sm:py-16 lg:px-6 lg:py-20">
      <style>{`
        aside::-webkit-scrollbar {
          width: 0;
        }
        aside {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
      <div className="flex flex-col gap-10 lg:flex-row lg:gap-16">
        {/* --- Sidebar (Table of Contents) --- */}
        <aside className="w-full lg:sticky lg:top-24 lg:w-[360px] lg:self-start lg:h-fit lg:overflow-y-auto">
          <h2 className="border-b border-[#E5D1F0] pb-2 text-[20px] font-semibold leading-none tracking-[-0.01em] text-[#3E3E3E] md:text-[21px]">
            Table Of Content
          </h2>
          <div className="mt-[18px] flex flex-col gap-[10px] sm:gap-[12px]">
            {sections.map((section, index) => {
              const isActive = activeTab === section.id;
              const distanceFromActive = Math.abs(index - activeIndex);
              const isNearActive = distanceFromActive === 1;
              const inactiveGlassEffect = isNearActive
                ? index < activeIndex
                  ? "bg-white/80 backdrop-blur-[2px] shadow-[inset_0_-13px_20px_-20px_rgba(120,0,176,0.9)]"
                  : "bg-white/80 backdrop-blur-[2px] shadow-[inset_0_13px_20px_-20px_rgba(120,0,176,0.9)]"
                : "bg-white";

              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSectionClick(section.id);
                  }}
                  className={`flex min-h-[36px] items-center rounded-[5px] border px-[14px] py-2 text-[14px] font-normal leading-tight tracking-[0.01em] transition-all duration-200 sm:px-[18px] sm:text-[15px]
                  ${isActive
                      ? "border-[#7800B0] bg-[#7800B0] text-white "
                      : `border-[#EFEFEF] text-[#7A7A7A] ${inactiveGlassEffect} hover:border-[#E8E8E8] hover:bg-white hover:text-[#5F5F5F]`
                    }`}
                >
                  {section.title}
                </a>
              );
            })}
          </div>
        </aside>

        <main className="w-full space-y-2 lg:w-3/4 lg:space-y-4">
          <p className="text-base leading-relaxed text-gray-500 sm:text-lg mb-8 font-semibold">Last Updated: April 2026</p>

          {/* Section 1 */}
          <section id="information-we-collect">
            <h2 className="mb-4 text-[28px] leading-tight text-gray-800 inline-block font-medium sm:text-3xl lg:mb-6 lg:text-4xl">Information We Collect</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">Personal Information</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Name</li>
              <li className="text-base leading-relaxed sm:text-lg">Email address</li>
              <li className="text-base leading-relaxed sm:text-lg">Phone number</li>
              <li className="text-base leading-relaxed sm:text-lg">ZIP/postal code</li>
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">Account Information</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Login credentials</li>
              <li className="text-base leading-relaxed sm:text-lg">Saved vehicles and preferences</li>
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">Usage Data</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Pages visited</li>
              <li className="text-base leading-relaxed sm:text-lg">Search filters</li>
              <li className="text-base leading-relaxed sm:text-lg">Device/browser info</li>
            </ul>
          </section>

          {/* Section 2 */}
          <section id="how-we-use">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight sm:text-3xl lg:mb-6 lg:text-4xl">How We Use Your Information</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">We use your data to:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Connect you with dealers (lead generation)</li>
              <li className="text-base leading-relaxed sm:text-lg">Provide search results based on location (ZIP code)</li>
              <li className="text-base leading-relaxed sm:text-lg">Improve platform performance</li>
              <li className="text-base leading-relaxed sm:text-lg">Personalize your experience</li>
              <li className="text-base leading-relaxed sm:text-lg">Communicate with you</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section id="sharing-information">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Sharing of Information</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">We may share your information with:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Car dealers and partners</li>
              <li className="text-base leading-relaxed sm:text-lg">Service providers (hosting, analytics, etc.)</li>
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg">We do not sell your personal data.</p>
          </section>

          {/* Section 4 */}
          <section id="cookies-tracking">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Cookies & Tracking</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">We may use cookies and tools such as:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Google Analytics</li>
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">To:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Analyze usage</li>
              <li className="text-base leading-relaxed sm:text-lg">Improve performance</li>
            </ul>
          </section>

          {/* Section 5 */}
          <section id="lead-submission">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Lead Submission Consent</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">When you submit your information:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">It is shared with dealers</li>
              <li className="text-base leading-relaxed sm:text-lg">They may contact you directly</li>
              
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg">You consent to these communications</p>
          </section>

          {/* Section 6 */}
          <section id="data-security">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Data Security</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg">We implement reasonable safeguards, but no system is 100% secure.</p>
          </section>

          {/* Section 7 */}
          <section id="your-rights">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Your Rights</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">You may:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Request access to your data</li>
              <li className="text-base leading-relaxed sm:text-lg">Request deletion</li>
              <li className="text-base leading-relaxed sm:text-lg">Opt out of communications</li>
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg">Contact us to do so.</p>
          </section>

          {/* Section 8 */}
          <section id="data-retention">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Data Retention</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">We retain data as needed to:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Provide services</li>
              <li className="text-base leading-relaxed sm:text-lg">Comply with legal obligations</li>
            </ul>
          </section>

          {/* Section 9 */}
          <section id="childrens-privacy">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Children's Privacy</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg">The platform is not intended for users under 13.</p>
          </section>

          {/* Section 10 */}
          <section id="changes">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Changes to This Policy</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg">We may update this policy at any time. Continued use means acceptance.</p>
          </section>

          {/* Section 11 */}
          <section id="startup-disclaimer">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Startup Disclaimer</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg">As a growing platform, our data practices may evolve. This Privacy Policy will be updated as new features and services are introduced.</p>
          </section>

          {/* Section 12 - Contact */}
          <section id="contact-us">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Contact</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="shrink-0 rounded bg-[#7800B0] p-2 text-white">
                  <MdEmail color="#FFFFFF" size={18} />
                </div>
                <a
                  href="mailto:sales@cardealmarketplace.com"
                  className="break-all text-base text-gray-500 hover:underline sm:text-lg"
                >
                  sales@cardealmarketplace.com
                </a>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default PrivacyContent;
