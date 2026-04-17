import React from 'react';

const TermsPage = () => {
  return (
    <div className="min-h-screen bg-[#EFE3F5] text-black py-12 px-6 md:px-12 lg:px-24 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-[#7800B0] mb-4 tracking-tight">
            TERMS <span className='text-black'>OF USE</span>
          </h1>
          <div className="space-y-1">
            <p className="text-xl font-bold">Car Deal Marketplace</p>
            <p className="text-sm opacity-70 italic font-medium text-[#7800B0]">Last Updated: April 2026</p>
          </div>
        </header>

        <main className="space-y-10 leading-relaxed text-justify">
          
          {/* Section 1 */}
          <section>
            <h2 className="text-2xl font-bold text-black mb-3">1. Acceptance of Terms</h2>
            <p>
              By accessing or using Car Deal Marketplace (“Company,” “we,” “us,” or “our”), you agree to be bound by these Terms of Use. If you do not agree, do not use the platform. We may update these Terms at any time. Continued use means you accept any changes.
            </p>
          </section>

          {/* Section 2 */}
          <section>
            <h2 className="text-2xl font-bold text-black mb-3">2. Description of Service</h2>
            <p className="mb-2">Car Deal Marketplace is an online platform that:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Displays vehicle listings from third-party dealers and sources</li>
              <li>Allows users to search, browse, and compare vehicles</li>
              <li>Enables users to submit inquiries and leads to dealers</li>
              <li>Provides tools such as pricing estimates, financing tools, and saved listings</li>
            </ul>
            <p className="mt-2 font-semibold">We are not a car dealer, broker, or lender.</p>
          </section>

          {/* Section 3 */}
          <section>
            <h2 className="text-2xl font-bold text-black mb-3">3. No Guarantee of Accuracy</h2>
            <p className="mb-2">We do not guarantee vehicle availability, pricing accuracy, vehicle condition or history, or dealer information. Listings may be:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Delayed</li>
              <li>Incomplete</li>
              <li>Outdated</li>
            </ul>
            <p className="mt-2 italic">Users should independently verify all information before making decisions.</p>
          </section>

          {/* Section 4 */}
          <section>
            <h2 className="text-2xl font-bold text-black mb-3">4. Third-Party Dealers & Transactions</h2>
            <p>
              All vehicle purchases, financing, and negotiations occur between you and third-party dealers. We do not own vehicles, do not participate in transactions, and are not responsible for dealer actions. You agree that Car Deal Marketplace is not liable for any disputes, losses, or damages arising from dealer interactions.
            </p>
          </section>

          {/* Section 5 */}
          <section>
            <h2 className="text-2xl font-bold text-black mb-3">5. Lead Submission & Communication</h2>
            <p className="mb-2">By submitting your information (e.g., name, email, phone, ZIP code), you consent to being contacted by dealers or partners and authorize us to share your information with relevant third parties. You may receive:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Calls</li>
              <li>Emails</li>
              <li>Text messages</li>
            </ul>
            <p className="mt-2 text-sm opacity-80">Message/data rates may apply.</p>
          </section>

          {/* Section 6 */}
          <section>
            <h2 className="text-2xl font-bold text-black mb-3">6. User Accounts</h2>
            <p className="mb-2">Users may create accounts to save favorite vehicles and track preferences. You are responsible for:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Maintaining account security</li>
              <li>All activity under your account</li>
            </ul>
            <p className="mt-2">We may suspend or terminate accounts at our discretion.</p>
          </section>

          {/* Section 7 */}
          <section>
            <h2 className="text-2xl font-bold text-black mb-3">7. Acceptable Use</h2>
            <p className="mb-2">You agree NOT to:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Use false or misleading information</li>
              <li>Attempt to scrape or copy data</li>
              <li>Interfere with platform functionality</li>
              <li>Use the platform for unlawful purposes</li>
            </ul>
          </section>

          {/* Section 8 */}
          <section>
            <h2 className="text-2xl font-bold text-black mb-3">8. Pricing & Financing Tools Disclaimer</h2>
            <p className="mb-2">Any payment estimates, APR calculations, or budget tools are estimates only and not offers. Actual terms depend on:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Credit approval</li>
              <li>Dealer terms</li>
              <li>Lender conditions</li>
            </ul>
          </section>

          {/* Section 9 */}
          <section>
            <h2 className="text-2xl font-bold text-black mb-3">9. Intellectual Property</h2>
            <p>
              All content on the platform, including design, branding, and software, is owned by Car Deal Marketplace and may not be copied or reused without permission.
            </p>
          </section>

          {/* Section 10 & 11 Combo */}
          <div className="grid md:grid-cols-2 gap-8">
            <section>
              <h2 className="text-2xl font-bold text-black mb-3">10. Limitation of Liability</h2>
              <p className="text-sm">
                Car Deal Marketplace is not liable for indirect, incidental, or consequential damages, losses from vehicle purchases, or errors in listings. Use the platform at your own risk.
              </p>
            </section>
            <section>
              <h2 className="text-2xl font-bold text-black mb-3">11. Disclaimer of Warranties</h2>
              <p className="text-sm italic">
                The platform is provided “as is” and “as available.” We make no warranties regarding accuracy, reliability, or availability.
              </p>
            </section>
          </div>

          {/* Final Sections */}
          <section className="border-t border-black/20 pt-8">
            <h2 className="text-2xl font-bold text-black mb-3">12. Startup Disclaimer</h2>
            <p>Car Deal Marketplace is an evolving platform. Features, services, and policies may change as we grow. These Terms may be updated and expanded over time to reflect improvements, partnerships, and regulatory requirements.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-black mb-3">13. Termination</h2>
            <p>We reserve the right to restrict access, suspend accounts, or remove content at any time, without notice.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-black mb-3">14. Governing Law</h2>
            <p>These Terms are governed by the laws of the United States and applicable state laws.</p>
          </section>

          <section className="bg-white/30 p-6 rounded-lg border border-black/10">
            <h2 className="text-2xl font-bold text-black mb-2">15. Contact</h2>
            <p className="font-medium">For questions regarding these terms, please reach out to:</p>
            <a 
              href="mailto:support@cardealmarketplace.com" 
              className="text-[#5a0085] underline hover:text-black transition-colors"
            >
              support@cardealmarketplace.com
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

export default TermsPage;