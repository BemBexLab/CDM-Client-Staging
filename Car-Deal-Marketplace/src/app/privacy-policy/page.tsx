"use client";
import React, { useState, useEffect } from "react";
import { FaPhoneAlt } from "react-icons/fa";
import { FaLocationDot } from "react-icons/fa6";
import { MdEmail } from "react-icons/md";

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
  const [activeTab, setActiveTab] = useState(sections[0].id);
  const activeIndex = sections.findIndex((section) => section.id === activeTab);

  useEffect(() => {
    let frameId = 0;

    const updateActiveTab = () => {
      const activationLine = window.innerHeight * 0.35;
      const currentSection = sections.reduce((activeSection, section) => {
        const heading = document.querySelector(`#${section.id} h2`);
        if (!heading) return activeSection;

        const { top } = heading.getBoundingClientRect();
        if (top <= activationLine) return section.id;

        return activeSection;
      }, sections[0].id);

      setActiveTab(currentSection);
    };

    const handleScroll = () => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(updateActiveTab);
    };

    updateActiveTab();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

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
                    const el = document.getElementById(section.id);
                    if (el)
                      el.scrollIntoView({ behavior: "smooth", block: "start" });
                    setActiveTab(section.id);
                  }}
                  className={`flex min-h-[36px] items-center rounded-[5px] border px-[14px] py-2 text-[14px] font-normal leading-tight tracking-[0.01em] transition-all duration-200 sm:px-[18px] sm:text-[15px]
                  ${
                    isActive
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
          <section id="information-we-collect">
            <h2 className="mb-4 text-[28px] leading-tight bg-gradient-to-r from-[#282828] to-[#8C8C8C] bg-clip-text text-transparent inline-block font-medium sm:text-3xl lg:mb-6 lg:text-4xl">Information We Collect</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg mb-4">We collect the following categories of information:</p>
            <div className="space-y-2 flex justify-between">
              <div>
                <h3 className="font-semibold text-gray-600 text-base mb-2">Personal Information</h3>
                <ul className="list-disc pl-6 space-y-1 text-gray-500">
                  <li className="text-base leading-relaxed sm:text-lg">Name</li>
                  <li className="text-base leading-relaxed sm:text-lg">Email address</li>
                  <li className="text-base leading-relaxed sm:text-lg">Phone number</li>
                  <li className="text-base leading-relaxed sm:text-lg">ZIP/postal code</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-gray-600 text-base mb-2">Account Information</h3>
                <ul className="list-disc pl-6 space-y-1 text-gray-500">
                  <li className="text-base leading-relaxed sm:text-lg">Login credentials</li>
                  <li className="text-base leading-relaxed sm:text-lg">Saved vehicles and preferences</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-gray-600 text-base mb-2">Usage Data</h3>
                <ul className="list-disc pl-6 space-y-1 text-gray-500">
                  <li className="text-base leading-relaxed sm:text-lg">Pages visited</li>
                  <li className="text-base leading-relaxed sm:text-lg">Search filters applied</li>
                  <li className="text-base leading-relaxed sm:text-lg">Device and browser information</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 2 */}
          <section id="how-we-use">
            <h2 className="mb-4 text-[28px] bg-gradient-to-r from-[#282828] to-[#8C8C8C] bg-clip-text text-transparent inline-block font-medium leading-tight sm:text-3xl lg:mb-6 lg:text-4xl">How We Use Your Information</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg mb-3">We utilize the data collected to:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500">
              <li className="text-base leading-relaxed sm:text-lg">Connect you with dealers (lead generation)</li>
              <li className="text-base leading-relaxed sm:text-lg">Provide localized search results based on your ZIP code</li>
              <li className="text-base leading-relaxed sm:text-lg">Improve platform performance and site architecture</li>
              <li className="text-base leading-relaxed sm:text-lg">Personalize your browsing experience</li>
              <li className="text-base leading-relaxed sm:text-lg">Communicate updates or responses to your inquiries</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section id="sharing-information">
            <h2 className="mb-4 text-[28px] bg-gradient-to-r from-[#282828] to-[#8C8C8C] bg-clip-text text-transparent inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Sharing of Information</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg mb-3">We may share your information with:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500">
              <li className="text-base leading-relaxed sm:text-lg">Verified car dealers and automotive partners</li>
              <li className="text-base leading-relaxed sm:text-lg">Service providers (hosting, security, and analytics)</li>
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg font-semibold mt-3">We do not sell your personal data to unrelated third parties.</p>
          </section>

          {/* Section 4 */}
          <section id="cookies-tracking">
            <h2 className="mb-4 text-[28px] bg-gradient-to-r from-[#282828] to-[#8C8C8C] bg-clip-text text-transparent inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Cookies & Tracking</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg mb-3">We use cookies and tools such as Google Analytics to:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500">
              <li className="text-base leading-relaxed sm:text-lg">Analyze user behavior and traffic</li>
              <li className="text-base leading-relaxed sm:text-lg">Optimize performance and site speed</li>
            </ul>
          </section>

          {/* Section 5 */}
          <section id="lead-submission">
            <h2 className="mb-4 text-[28px] bg-gradient-to-r from-[#282828] to-[#8C8C8C] bg-clip-text text-transparent inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Lead Submission</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg italic">
              When you submit your information, it is shared directly with dealers. By submitting, you consent to being contacted by these dealers via their own communication methods.
            </p>
          </section>

          {/* Section 6 */}
          <section id="data-security">
            <h2 className="mb-4 text-[28px] bg-gradient-to-r from-[#282828] to-[#8C8C8C] bg-clip-text text-transparent inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Data Security</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg">
              We implement reasonable administrative and technical safeguards to protect your information. However, please be aware that no system is 100% secure; we cannot guarantee absolute security of your data.
            </p>
          </section>

          {/* Section 7 */}
          <section id="your-rights">
            <h2 className="mb-4 text-[28px] bg-gradient-to-r from-[#282828] to-[#8C8C8C] bg-clip-text text-transparent inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Your Rights</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg mb-3">Depending on your location, you may have the right to:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-500">
              <li className="text-base leading-relaxed sm:text-lg">Request access to the personal data we hold</li>
              <li className="text-base leading-relaxed sm:text-lg">Request the deletion of your data</li>
              <li className="text-base leading-relaxed sm:text-lg">Opt out of marketing communications</li>
            </ul>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg mt-3">Please contact us via the email below to exercise these rights.</p>
          </section>

          {/* Section 8 */}
          <section id="data-retention">
            <h2 className="mb-4 text-[28px] bg-gradient-to-r from-[#282828] to-[#8C8C8C] bg-clip-text text-transparent inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Data Retention</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg">
              We retain data as long as necessary to provide our services and comply with legal obligations.
            </p>
          </section>

          {/* Section 9 */}
          <section id="childrens-privacy">
            <h2 className="mb-4 text-[28px] bg-gradient-to-r from-[#282828] to-[#8C8C8C] bg-clip-text text-transparent inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Children's Privacy</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg">
              The platform is not intended for users under the age of 13. We do not knowingly collect data from children.
            </p>
          </section>

          {/* Section 10 */}
          <section id="changes">
            <h2 className="mb-4 text-[28px] bg-gradient-to-r from-[#282828] to-[#8C8C8C] bg-clip-text text-transparent inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Changes</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg">
              We may update this policy at any time. Continued use of the site signifies acceptance of these changes.
            </p>
          </section>

          {/* Section 11 */}
          <section id="startup-disclaimer">
            <h2 className="mb-4 text-[28px] bg-gradient-to-r from-[#282828] to-[#8C8C8C] bg-clip-text text-transparent inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Startup Disclaimer</h2>
            <p className="text-base leading-relaxed text-gray-500 sm:text-lg italic">
              As an evolving startup, Car Deal Marketplace is constantly improving. Our data practices may evolve as we introduce new features and partnerships. This Privacy Policy will be updated transparently to reflect our growth.
            </p>
          </section>

          {/* Section 12 - Contact Us */}
          <section id="contact-us">
            <h2 className="mb-4 text-[28px] bg-gradient-to-r from-[#282828] to-[#8C8C8C] bg-clip-text text-transparent inline-block font-medium leading-tight  sm:text-3xl lg:mb-6 lg:text-4xl">Contact Us</h2>
            <p className="mb-6 text-base text-gray-500 sm:text-lg lg:mb-8">
              For privacy-related inquiries or data requests:
            </p>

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