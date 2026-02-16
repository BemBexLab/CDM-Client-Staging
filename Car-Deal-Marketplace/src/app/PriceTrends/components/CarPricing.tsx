import Link from "next/link"
import { ArrowRight } from "lucide-react"

export default function CarPricing() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 mt-80 sm:mt-60 xl:mt-40 2xl:mt-20">

      {/* Heading */}
      <div className="text-center mb-6">
        <h1 className="self-stretch text-[#282828] text-center font-geist-mono font-bold text-[26px] md:text-[42px] capitalize mb-5">
          Car Pricing That&apos;s Driving The Market
          <div className="w-1/7 border-b-4 border-[#7800B0] mx-auto"></div>
        </h1>

        <p className="text-[#626262] max-w-3xl mx-auto">
          Check out the vehicles significantly impacting the market because of recent price changes.
        </p>
      </div>

      {/* Main content */}
      <div className="bg-[#EFE3F5] rounded-3xl p-6 md:p-8">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Left column - Top Makes */}
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-4">Top Makes</h2>

            <div className="space-y-4 font-geist-mono">
              {/* Tesla */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="md:flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-bold text-[#7800B0]">Tesla</h3>
                    <p className="text-sm text-gray-600 mt-1">#1 Price decrease over past 30 days</p>
                    <Link
                      href="#"
                      className="inline-flex items-center text-gray-800 font-semibold mt-4 hover:text-purple-700 transition-colors"
                    >
                      Shop Now <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </div>
                  <div className="max-md:mt-5 text-5xl md:text-7xl font-bold text-[#7800B0]">-1.2%</div>
                </div>
              </div>

              {/* Nissan */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="md:flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-bold text-[#7800B0]">Nissan</h3>
                    <p className="text-sm text-gray-600 mt-1">#2 Price decrease over past 30 days</p>
                    <Link
                      href="#"
                      className="inline-flex items-center text-gray-800 font-semibold mt-4 hover:text-purple-700 transition-colors"
                    >
                      Shop Now <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </div>
                  <div className="max-md:mt-5 text-5xl md:text-7xl font-bold text-[#7800B0]">+1.2%</div>
                </div>
              </div>

              {/* Mitsubishi */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="md:flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-bold text-[#7800B0]">Mitsubishi</h3>
                    <p className="text-sm text-gray-600 mt-1">#3 Price decrease over past 30 dayS</p>
                    <Link
                      href="#"
                      className="inline-flex items-center text-gray-800 font-semibold mt-4 hover:text-purple-700 transition-colors"
                    >
                      Shop Now <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </div>
                  <div className="max-md:mt-5 text-5xl md:text-7xl font-bold text-[#7800B0]">+1.5%</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right column - Top Models */}
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-4">Top Models</h2>

            <div className="space-y-4">
              {/* Prologue */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="md:flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-bold text-[#7800B0]">Prologue</h3>
                    <p className="text-sm text-gray-600 mt-1">#1 Price decrease over past 30 days</p>
                    <Link
                      href="#"
                      className="inline-flex items-center text-gray-800 font-semibold mt-4 hover:text-purple-700 transition-colors"
                    >
                      Shop Now <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </div>
                  <div className="max-md:mt-5 text-5xl md:text-7xl font-bold text-[#7800B0]">-2.1%</div>
                </div>
              </div>

              {/* i4 */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="md:flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-semibold text-[#7800B0]">i4</h3>
                    <p className="text-sm text-gray-600 mt-1">#2 Price decrease over past 30 days</p>
                    <Link
                      href="#"
                      className="inline-flex items-center text-gray-800 font-semibold mt-4 hover:text-purple-700 transition-colors"
                    >
                      Shop Now <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </div>
                  <div className="max-md:mt-5 text-5xl md:text-7xl font-bold text-[#7800B0]">-2.0%</div>
                </div>
              </div>

              {/* Grand Cherokee 4xe */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="md:flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-bold text-[#7800B0]">Grand Cherokee 4xe</h3>
                    <p className="text-sm text-gray-600 mt-1">#3 Price decrease over past 30 days</p>
                    <Link
                      href="#"
                      className="inline-flex items-center text-gray-800 font-semibold mt-4 hover:text-purple-700 transition-colors"
                    >
                      Shop Now <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </div>
                  <div className="max-md:mt-5 text-5xl md:text-7xl font-bold text-[#7800B0]">-1.5%</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer note */}
        <p className="text-xs text-gray-500 text-center mt-8">
          *CarGurus meticulously monitors the prices of millions of pre-owned vehicle listings, offering users precise
          and up-to-date market insights.
        </p>
      </div>
    </div>
  )
}
