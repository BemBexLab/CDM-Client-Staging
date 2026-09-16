"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FaChevronDown } from "react-icons/fa";
import Button from "../../../components/Button";
import { fetchLeaseFilterOptions } from "../../../lib/api";

type LeaseFilterOption = {
  value?: string;
  count?: number;
};

type LeaseFilterOptions = {
  makes?: LeaseFilterOption[];
  modelsByMake?: Record<string, string[]>;
};

export default function HomeHero() {
  const [activeTab, setActiveTab] = useState<"Buy" | "Sell/Trades">("Sell/Trades");

  const [makes, setMakes] = useState<string[]>([]);
  const [models, setModels] = useState<string[]>([]);
  const [modelsByMake, setModelsByMake] = useState<Record<string, string[]>>({});
  const [selectedMake, setSelectedMake] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [sellZip, setSellZip] = useState<string>("");
  const [sellPlateOrVin, setSellPlateOrVin] = useState<string>("");
  const [sellState, setSellState] = useState<string>("");
  const [loadingMakes, setLoadingMakes] = useState(false);
  const router = useRouter();

  const handleTabClick = (tab: "Buy" | "Sell/Trades") => {
    setActiveTab(tab);
  };

  useEffect(() => {
    let mounted = true;
    setLoadingMakes(true);
    fetchLeaseFilterOptions()
      .then((res: LeaseFilterOptions) => {
        if (!mounted) return;

        const modelsByMake = res.modelsByMake || {};
        const makesFromApi = (res.makes || [])
          .map((make) => make?.value)
          .filter((make): make is string => Boolean(make));
        const uniqueMakes = Array.from(
          new Set(makesFromApi.length > 0 ? makesFromApi : Object.keys(modelsByMake))
        ).sort((a, b) => a.localeCompare(b));

        setModelsByMake(modelsByMake);
        setMakes(uniqueMakes);
        setLoadingMakes(false);
      })
      .catch((e) => {
        if (!mounted) return;
        console.error("Failed to load lease filter options:", e);
        setLoadingMakes(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedMake) {
      setModels([]);
      return;
    }
    const ms = Array.from(new Set(modelsByMake[selectedMake] || []))
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
    setModels(ms);
  }, [selectedMake, modelsByMake]);

  const handleGetOffers = () => {
    if (activeTab === "Sell/Trades") {
      const params = new URLSearchParams();
      params.set("option", "trade");
      params.set("step", "2");
      if (sellState) params.set("state", sellState);
      if (sellPlateOrVin) params.set("plateOrVin", sellPlateOrVin);
      if (sellZip) params.set("zipCode", sellZip);
      const url = `/SellMyCar?${params.toString()}`;
      router.push(url);
      return;
    }

    const params = new URLSearchParams();
    if (selectedMake) params.set("make", selectedMake);
    if (selectedModel) params.set("model", selectedModel);

    const query = params.toString();
    const url = query ? `/LeaseDeals?${query}` : "/LeaseDeals";
    router.push(url);
  };

  return (
    <section className="relative w-full lg:h-[450px] bg-[#EFE3F5] lg:bg-transparent max-md:mb-34 max-lg:mb-34 max-xl:mb-80 max-2xl:mb-60 mb-48">
      {/* Background split (only for large screens) */}
      <div className="hidden lg:flex absolute top-0 left-0 w-full h-full z-0">
        <div className="w-3/4 bg-[#EFE3F5]" />
        <div className="w-1/4 bg-[#7800B0]" />
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row h-full px-6 md:px-16 lg:px-32 pt-10 lg:pt-20 gap-10 lg:gap-0">
        {/* Left content */}
        <div className="flex flex-col items-start gap-5 max-w-[700px]">
          <div className="border-[#7800B0] border-l-4 pl-4 py-4">
            <h1 className="text-[#282828] text-3xl sm:text-5xl lg:text-[40px] xl:text-[40px] 2xl:text-[42px] font-bold leading-tight capitalize font-['Helvetica Now']">
              Your Car Deserves the Best Price
            </h1>
            <p className="text-[#626262] text-base sm:text-lg lg:text-[14px] font-normal leading-tight font-['Helvetica Now']">
              Our smart marketplace connects you with trusted dealers and buyers, helping you receive competitive offers for your vehicle.
            </p>
          </div>
        </div>

        {/* Car image */}
        <div className="absolute top-[180px] sm:top-[200px] md:top-44 xl:top-5 right-0 w-full sm:w-[600px] md:w-[800px] lg:w-[1000px] h-[300px] lg:h-[700px] pointer-events-none">
          <div className="relative w-full h-full">
            <Image
              src="/homehero.webp"
              alt="Car Image"
              fill
              className="object-contain object-right"
              priority
            />
          </div>
        </div>

        {/* Form */}
        <div className="relative lg:absolute bottom-[-100px] z-20 w-full sm:w-[400px]  min-[300px]:mt-[85px] min-[370px]:mt-[120px] min-[472px]:mt-[150px] min-[500px]:mt-[190px] sm:mt-[140px] md:mt-[130px] lg:mt-[200px]">
          <div className="bg-white rounded-2xl shadow-md p-6 flex flex-col gap-4">
            {/* Tabs */}
            <div className="flex bg-[#F8F8F8] p-1 rounded-full">
              <button
                className={`w-1/2 py-2 text-sm font-medium rounded-full ${activeTab === "Sell/Trades"
                  ? "bg-[#7800B0] text-white"
                  : "text-black"
                  }`}
                onClick={() => handleTabClick("Sell/Trades")}
              >
                Sell/Trades
              </button>
              <button
                className={`w-1/2 py-2 text-sm font-medium rounded-full ${activeTab === "Buy" ? "bg-[#7800B0] text-white" : "text-black"
                  }`}
                onClick={() => handleTabClick("Buy")}
              >
                Lease Deals
              </button>
            </div>

            {/* Conditional Fields */}
            {activeTab === "Buy" ? (
              <>
                {/* Row 1: Used/New + Make */}
                <div className="flex flex-col sm:flex-row gap-3 w-full">
                  {/* <div className="relative w-full">
                    <select
                      value={selectedCondition}
                      onChange={(e) => {
                        const v = e.target.value;
                        setSelectedCondition(v);
                        setSelectedMake("");
                        setSelectedModel("");
                      }}
                      className="bg-[#F1F1F1] text-black py-3 px-4 pr-10 rounded-full w-full focus:outline-none appearance-none"
                    >
                      <option value="">Condition</option>
                      <option value="Used">Used</option>
                      <option value="New">New</option>
                    </select>
                    <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-black">
                      <FaChevronDown size={13} />
                    </span>
                  </div> */}

                  <div className="relative w-full">
                    <select
                      value={selectedMake}
                      onChange={(e) => {
                        const mk = e.target.value;
                        setSelectedMake(mk);
                        setSelectedModel("");
                      }}
                      className="bg-[#F1F1F1] text-black py-3 px-4 pr-10 rounded-full w-full focus:outline-none appearance-none"
                    >
                      <option value="">Make</option>
                      {loadingMakes && <option value="">Loading...</option>}
                      {!loadingMakes && makes.length === 0 && <option value="">No makes</option>}
                      {makes.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                    <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-black">
                      <FaChevronDown size={13} />
                    </span>
                  </div>
                </div>

                {/* Row 2: Model + Zip Code */}
                <div className="flex flex-col sm:flex-row gap-3 w-full">
                  <div className="relative w-full">
                    <select
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                      disabled={!selectedMake}
                      className="bg-[#F1F1F1] text-black py-3 px-4 pr-10 rounded-full w-full focus:outline-none appearance-none"
                    >
                      <option value="">Model</option>
                      {!selectedMake && <option value="">Select a make first</option>}
                      {selectedMake && models.length === 0 && <option value="">No models</option>}
                      {models.map((mo) => (
                        <option key={mo} value={mo}>
                          {mo}
                        </option>
                      ))}
                    </select>
                    <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-black">
                      <FaChevronDown size={13} />
                    </span>
                  </div>

                  {/* <div className="relative w-full">
                    <input
                      type="text"
                      placeholder="Year"
                      value={yearInput}
                      onChange={(e) => setYearInput(e.target.value)}
                      className="bg-[#F1F1F1] text-black py-3 px-4 rounded-full w-full focus:outline-none"
                    />
                  </div> */}
                </div>
              </>
            ) : (
              <>
                {/* Sell/Trades: VIN / Plate + State (row 1), Zip Code (row 2) */}
                <div className="flex flex-col gap-3 w-full">
                  <div className="flex flex-col sm:flex-row gap-3 w-full">
                    <div className="relative w-full">
                      <input
                        type="text"
                        placeholder="VIN or License Plate"
                        value={sellPlateOrVin}
                        onChange={(e) => setSellPlateOrVin(e.target.value)}
                        className="bg-[#F1F1F1] text-black py-3 px-4 rounded-full w-full focus:outline-none"
                      />
                    </div>

                    <div className="relative w-full">
                      <select value={sellState} onChange={(e) => setSellState(e.target.value)} className="bg-[#F1F1F1] text-black py-3 px-4 pr-10 rounded-full w-full focus:outline-none appearance-none">
                        <option value="">State</option>
                        <option value="AL">AL</option>
                        <option value="AK">AK</option>
                        <option value="AZ">AZ</option>
                        <option value="AR">AR</option>
                        <option value="CA">CA</option>
                        <option value="CO">CO</option>
                        <option value="CT">CT</option>
                        <option value="DE">DE</option>
                        <option value="FL">FL</option>
                        <option value="GA">GA</option>
                        <option value="HI">HI</option>
                        <option value="ID">ID</option>
                        <option value="IL">IL</option>
                        <option value="IN">IN</option>
                        <option value="IA">IA</option>
                        <option value="KS">KS</option>
                        <option value="KY">KY</option>
                        <option value="LA">LA</option>
                        <option value="ME">ME</option>
                        <option value="MD">MD</option>
                        <option value="MA">MA</option>
                        <option value="MI">MI</option>
                        <option value="MN">MN</option>
                        <option value="MS">MS</option>
                        <option value="MO">MO</option>
                        <option value="MT">MT</option>
                        <option value="NE">NE</option>
                        <option value="NV">NV</option>
                        <option value="NH">NH</option>
                        <option value="NJ">NJ</option>
                        <option value="NM">NM</option>
                        <option value="NY">NY</option>
                        <option value="NC">NC</option>
                        <option value="ND">ND</option>
                        <option value="OH">OH</option>
                        <option value="OK">OK</option>
                        <option value="OR">OR</option>
                        <option value="PA">PA</option>
                        <option value="RI">RI</option>
                        <option value="SC">SC</option>
                        <option value="SD">SD</option>
                        <option value="TN">TN</option>
                        <option value="TX">TX</option>
                        <option value="UT">UT</option>
                        <option value="VT">VT</option>
                        <option value="VA">VA</option>
                        <option value="WA">WA</option>
                        <option value="WV">WV</option>
                        <option value="WI">WI</option>
                        <option value="WY">WY</option>
                      </select>
                      <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-black">
                        <FaChevronDown size={13} />
                      </span>
                    </div>
                  </div>

                  <div className="relative w-full">
                    <input
                      type="text"
                      placeholder="Zip Code"
                      value={sellZip}
                      onChange={(e) => setSellZip(e.target.value)}
                      className="bg-[#F1F1F1] text-black py-3 px-4 rounded-full w-full focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Submit Button – Full width in both tabs */}
            <div className="w-full">
              <Button onClick={handleGetOffers} className="text-center py-3 px-4 rounded-3xl font-semibold w-full">
                {activeTab === "Buy" ? "Search" : "Continue"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
