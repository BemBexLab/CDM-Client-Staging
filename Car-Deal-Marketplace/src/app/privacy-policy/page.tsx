import React from 'react';

const PrivacyPage = () => {
  return (
    <div className="min-h-screen bg-[#EFE3F5] text-black py-12 px-6 md:px-12 lg:px-24 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-[#7800B0] mb-4 tracking-tight">
            PRIVACY <span className='text-black'>POLICY</span>
          </h1>
          <div className="space-y-1">
            <p className="text-xl font-bold">Car Deal Marketplace</p>
            <p className="text-sm opacity-70 italic font-medium text-[#7800B0]">Last Updated: April 2026</p>
          </div>
        </header>

        <main className="space-y-10 leading-relaxed text-justify">
          
          {/* Section 1 */}
          <section>
            <h2 className="text-2xl font-bold text-black mb-3">1. Information We Collect</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <h3 className="font-bold text-[#7800B0]">Personal Information</h3>
                <ul className="list-disc pl-5 mt-2 text-sm space-y-1">
                  <li>Name</li>
                  <li>Email address</li>
                  <li>Phone number</li>
                  <li>ZIP/postal code</li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-[#7800B0]">Account Information</h3>
                <ul className="list-disc pl-5 mt-2 text-sm space-y-1">
                  <li>Login credentials</li>
                  <li>Saved vehicles and preferences</li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-[#7800B0]">Usage Data</h3>
                <ul className="list-disc pl-5 mt-2 text-sm space-y-1">
                  <li>Pages visited</li>
                  <li>Search filters applied</li>
                  <li>Device and browser information</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 2 */}
          <section>
            <h2 className="text-2xl font-bold text-black mb-3">2. How We Use Your Information</h2>
            <p className="mb-2">We utilize the data collected to:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Connect you with dealers (lead generation)</li>
              <li>Provide localized search results based on your ZIP code</li>
              <li>Improve platform performance and site architecture</li>
              <li>Personalize your browsing experience</li>
              <li>Communicate updates or responses to your inquiries</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section>
            <h2 className="text-2xl font-bold text-black mb-3">3. Sharing of Information</h2>
            <p className="mb-2">We may share your information with:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Verified car dealers and automotive partners</li>
              <li>Service providers (hosting, security, and analytics)</li>
            </ul>
            <p className="mt-3 font-bold text-[#7800B0]">We do not sell your personal data to unrelated third parties.</p>
          </section>

          {/* Section 4 & 5 Combo */}
          <div className="grid md:grid-cols-2 gap-8">
            <section className="bg-white/20 p-5 rounded-lg">
              <h2 className="text-2xl font-bold text-black mb-3">4. Cookies & Tracking</h2>
              <p className="text-sm mb-2">We use cookies and tools such as <strong>Google Analytics</strong> to:</p>
              <ul className="list-disc pl-5 text-sm space-y-1">
                <li>Analyze user behavior and traffic</li>
                <li>Optimize performance and site speed</li>
              </ul>
            </section>
            <section className="bg-white/20 p-5 rounded-lg">
              <h2 className="text-2xl font-bold text-black mb-3">5. Lead Submission</h2>
              <p className="text-sm italic">
                When you submit your information, it is shared directly with dealers. By submitting, you consent to being contacted by these dealers via their own communication methods.
              </p>
            </section>
          </div>

          {/* Section 6 & 7 */}
          <section>
            <h2 className="text-2xl font-bold text-black mb-3">6. Data Security</h2>
            <p>
              We implement reasonable administrative and technical safeguards to protect your information. However, please be aware that no system is 100% secure; we cannot guarantee absolute security of your data.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-black mb-3">7. Your Rights</h2>
            <p className="mb-2">Depending on your location, you may have the right to:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Request access to the personal data we hold</li>
              <li>Request the deletion of your data</li>
              <li>Opt out of marketing communications</li>
            </ul>
            <p className="mt-2">Please contact us via the email below to exercise these rights.</p>
          </section>

          {/* Section 8, 9, 10 */}
          <div className="grid md:grid-cols-3 gap-6">
            <section>
              <h2 className="text-xl font-bold text-black mb-2">8. Data Retention</h2>
              <p className="text-sm">We retain data as long as necessary to provide our services and comply with legal obligations.</p>
            </section>
            <section>
              <h2 className="text-xl font-bold text-black mb-2">9. Children’s Privacy</h2>
              <p className="text-sm">The platform is not intended for users under the age of 13. We do not knowingly collect data from children.</p>
            </section>
            <section>
              <h2 className="text-xl font-bold text-black mb-2">10. Changes</h2>
              <p className="text-sm">We may update this policy at any time. Continued use of the site signifies acceptance of these changes.</p>
            </section>
          </div>

          {/* Section 11 */}
          <section className="border-t border-black/20 pt-8">
            <h2 className="text-2xl font-bold text-black mb-3">11. Startup Disclaimer</h2>
            <p className="italic opacity-80">
              As an evolving startup, Car Deal Marketplace is constantly improving. Our data practices may evolve as we introduce new features and partnerships. This Privacy Policy will be updated transparently to reflect our growth.
            </p>
          </section>

          {/* Contact Section */}
          <section className="bg-white/40 p-8 rounded-xl border border-[#7800B0]/20 text-center">
            <h2 className="text-2xl font-bold text-black mb-2">12. Contact Us</h2>
            <p className="mb-4">For privacy-related inquiries or data requests:</p>
            <a 
              href="mailto:sales@cardealmarketplace.com" 
              className="text-lg font-bold text-[#7800B0] hover:underline transition-all"
            >
              sales@cardealmarketplace.com
            </a>
          </section>

        </main>
        
        <footer className="mt-20 text-center text-xs opacity-50 uppercase tracking-widest">
          &copy; {new Date().getFullYear()} Car Deal Marketplace. All Rights Reserved.
        </footer>
      </div>
    </div>
  );
};

export default PrivacyPage;