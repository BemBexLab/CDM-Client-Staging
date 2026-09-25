"use client";
import React from "react";
import { FaPhoneAlt } from "react-icons/fa";
import { FaLocationDot } from "react-icons/fa6";
import { MdEmail } from "react-icons/md";
import { useSidebarSectionNavigation } from "@/components/legal/useSidebarSectionNavigation";

const sections = [
  { id: "acceptance-of-terms", title: "Acceptance of Terms" },
  { id: "description-of-service", title: "Description of Service" },
  { id: "no-guarantee-of-accuracy", title: "No Guarantee of Accuracy" },
  { id: "third-party-dealers", title: "Third-Party Dealers & Transactions" },
  { id: "lead-submission", title: "Lead Submission & Communication" },
  { id: "user-accounts", title: "User Accounts" },
  { id: "acceptable-use", title: "Acceptable Use" },
  { id: "pricing-financing-tools", title: "Pricing & Financing Tools Disclaimer" },
  { id: "intellectual-property", title: "Intellectual Property" },
  { id: "limitation-of-liability", title: "Limitation of Liability" },
  { id: "disclaimer-of-warranties", title: "Disclaimer of Warranties" },
  { id: "startup-disclaimer", title: "Startup Disclaimer" },
  { id: "termination", title: "Termination" },
  { id: "governing-law", title: "Governing Law" },
  { id: "contact", title: "Contact" },
];

const TermsContent = () => {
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

          {/* Section 1 */}
          <section id="acceptance-of-terms">
            <h2 className="mb-4 text-[28px] leading-tight text-gray-800 inline-block font-medium sm:text-3xl lg:mb-0 lg:text-4xl">Acceptance of Terms</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg">
              By accessing or using Car Deal Marketplace (“Company,” “we,” “us,” or “our”), you agree to be bound by these Terms of Use. If you do not agree, do not use the platform. We may update these Terms at any time. Continued use means you accept any changes.
            </p>
          </section>

          {/* Section 2 */}
          <section id="description-of-service">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight sm:text-3xl lg:mb-6 lg:text-4xl">Description of Service</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg mb-3">Car Deal Marketplace is an online platform that:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500">
              <li className="text-base leading-relaxed sm:text-lg">Displays vehicle listings from third-party dealers and sources</li>
              <li className="text-base leading-relaxed sm:text-lg">Allows users to search, browse, and compare vehicles</li>
              <li className="text-base leading-relaxed sm:text-lg">Enables users to submit inquiries and leads to dealers</li>
              <li className="text-base leading-relaxed sm:text-lg">Provides tools such as pricing estimates, financing tools, and saved listings</li>
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mt-3">We are not a car dealer, broker, or lender.</p>
          </section>

          {/* Section 3 */}
          <section id="no-guarantee-of-accuracy">
            <h2 className="mb-4 text-[28px] leading-tight text-gray-800 inline-block font-medium sm:text-3xl lg:mb-6 lg:text-4xl">No Guarantee of Accuracy</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">We do not guarantee:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Vehicle availability</li>
              <li className="text-base leading-relaxed sm:text-lg">Pricing accuracy</li>
              <li className="text-base leading-relaxed sm:text-lg">Vehicle condition or history</li>
              <li className="text-base leading-relaxed sm:text-lg">Dealer information</li>
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">Listings may be:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Delayed</li>
              <li className="text-base leading-relaxed sm:text-lg">Incomplete</li>
              <li className="text-base leading-relaxed sm:text-lg">Outdated</li>
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg italic">Users should independently verify all information before making decisions.</p>
          </section>

          {/* Section 4 */}
          <section id="third-party-dealers">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Third-Party Dealers & Transactions</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg mb-3">All vehicle purchases, financing, and negotiations occur between you and third-party dealers.</p>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">We:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Do not own vehicles</li>
              <li className="text-base leading-relaxed sm:text-lg">Do not participate in transactions</li>
              <li className="text-base leading-relaxed sm:text-lg">Are not responsible for dealer actions</li>
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg">You agree that Car Deal Marketplace is not liable for any disputes, losses, or damages arising from dealer interactions.</p>
          </section>

          {/* Section 5 */}
          <section id="lead-submission">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Lead Submission & Communication</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">By submitting your information (e.g., name, email, phone, ZIP code), you:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Consent to being contacted by dealers or partners</li>
              <li className="text-base leading-relaxed sm:text-lg">Authorize us to share your information with relevant third parties</li>
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">You may receive:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Calls</li>
              <li className="text-base leading-relaxed sm:text-lg">Emails</li>
              <li className="text-base leading-relaxed sm:text-lg">Text messages</li>
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg text-sm opacity-80">Message/data rates may apply.</p>
          </section>

          {/* Section 6 */}
          <section id="user-accounts">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">User Accounts</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">Users may create accounts to:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Save favorite vehicles</li>
              <li className="text-base leading-relaxed sm:text-lg">Track preferences</li>
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">You are responsible for:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Maintaining account security</li>
              <li className="text-base leading-relaxed sm:text-lg">All activity under your account</li>
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg">We may suspend or terminate accounts at our discretion.</p>
          </section>

          {/* Section 7 */}
          <section id="acceptable-use">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Acceptable Use</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">You agree NOT to:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Use false or misleading information</li>
              <li className="text-base leading-relaxed sm:text-lg">Attempt to scrape or copy data</li>
              <li className="text-base leading-relaxed sm:text-lg">Interfere with platform functionality</li>
              <li className="text-base leading-relaxed sm:text-lg">Use the platform for unlawful purposes</li>
            </ul>
          </section>

          {/* Section 8 */}
          <section id="pricing-financing-tools">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Pricing & Financing Tools Disclaimer</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">Any:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Payment estimates</li>
              <li className="text-base leading-relaxed sm:text-lg">APR calculations</li>
              <li className="text-base leading-relaxed sm:text-lg">Budget tools</li>
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg mb-4">Are estimates only and not offers.</p>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">Actual terms depend on:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Credit approval</li>
              <li className="text-base leading-relaxed sm:text-lg">Dealer terms</li>
              <li className="text-base leading-relaxed sm:text-lg">Lender conditions</li>
            </ul>
          </section>

          {/* Section 9 */}
          <section id="intellectual-property">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Intellectual Property</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">All content on the platform, including:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Design</li>
              <li className="text-base leading-relaxed sm:text-lg">Branding</li>
              <li className="text-base leading-relaxed sm:text-lg">Software</li>
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg">Is owned by Car Deal Marketplace and may not be copied or reused without permission.</p>
          </section>

          {/* Section 10 */}
          <section id="limitation-of-liability">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Limitation of Liability</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">To the maximum extent permitted by law:</p>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">Car Deal Marketplace is not liable for:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Any indirect, incidental, or consequential damages</li>
              <li className="text-base leading-relaxed sm:text-lg">Losses from vehicle purchases</li>
              <li className="text-base leading-relaxed sm:text-lg">Errors in listings or pricing</li>
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg">Use the platform at your own risk.</p>
          </section>

          {/* Section 11 */}
          <section id="disclaimer-of-warranties">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Disclaimer of Warranties</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg mb-3">The platform is provided "as is" and "as available."</p>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">We make no warranties regarding:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Accuracy</li>
              <li className="text-base leading-relaxed sm:text-lg">Reliability</li>
              <li className="text-base leading-relaxed sm:text-lg">Availability</li>
            </ul>
          </section>

          {/* Section 12 */}
          <section id="startup-disclaimer">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Startup Disclaimer</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg mb-3">Car Deal Marketplace is an evolving platform. Features, services, and policies may change as we grow.</p>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg">These Terms may be updated and expanded over time to reflect improvements, partnerships, and regulatory requirements.</p>
          </section>

          {/* Section 13 */}
          <section id="termination">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Termination</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mb-3">We reserve the right to:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500 mb-4">
              <li className="text-base leading-relaxed sm:text-lg">Restrict access</li>
              <li className="text-base leading-relaxed sm:text-lg">Suspend accounts</li>
              <li className="text-base leading-relaxed sm:text-lg">Remove content</li>
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg">At any time, without notice.</p>
          </section>

          {/* Section 14 */}
          <section id="governing-law">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Governing Law</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg">These Terms are governed by the laws of the United States and applicable state laws.</p>
          </section>

          {/* Section 15 - Contact */}
          <section id="contact">
            <h2 className="mb-4 text-[28px] text-gray-800 inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Contact</h2>
            <p className="mb-6 text-base text-gray-500 sm:text-lg lg:mb-8">
              For questions:
            </p>

            <div className="space-y-4">


              <div className="flex items-center gap-3 sm:gap-4">
                <div className="shrink-0 rounded bg-[#7800B0] p-2 text-white">
                  <MdEmail color="#FFFFFF" size={18} />
                </div>
                <a
                  href="mailto:support@cardealmarketplace.com"
                  className="break-all text-base text-gray-500 hover:underline sm:text-lg"
                >
                  support@cardealmarketplace.com
                </a>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default TermsContent;
