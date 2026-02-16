import Button from "@/components/Button";
import { FaLocationDot, FaChevronDown } from "react-icons/fa6";

export default function SearchForDealer() {
  return (
    <div className="flex justify-center px-4 mt-20 md:mt-40 mb-30">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-sm p-10 flex flex-col items-center gap-8 border">
        {/* Title */}
        <div className="text-center">
          <h2 className="font-geist-mono font-bold text-[26px] md:text-[42px] text-[#282828]">
            Search For Dealers
          </h2>
          <div className="mt-1 w-36 h-1 bg-[#7800B0] mx-auto" />
        </div>

        {/* Form Fields */}
        <div className="w-full flex flex-col gap-5">
          {/* Location Field */}
          <div className="flex flex-col gap-2">
            <label className="text-md text-[#282828] font-medium">Location</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Location"
                className="w-full bg-[#eee] rounded-full py-3 px-5 pr-12 text-sm text-[#282828] placeholder:text-[#555] focus:outline-none"
              />
              <button className="absolute right-3 top-1/2 -translate-y-1/2 text-white bg-[#7800B0] p-2 rounded-full">
                <FaLocationDot />
              </button>
            </div>
          </div>

          {/* Distance Dropdown */}
          <div className="flex flex-col gap-2">
            <label className="text-md text-[#282828] font-medium">Distance</label>
            <div className="relative">
              <select className="w-full bg-[#eee] rounded-full py-3 px-5 pr-10 text-sm text-[#282828] focus:outline-none appearance-none">
                <option>10 mi</option>
                <option>5 mi</option>
                <option>25 mi</option>
                <option>50 mi</option>
                <option>100 mi</option>
              </select>
              <FaChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555] pointer-events-none text-sm" />
            </div>
          </div>

          {/* Dealership Type Dropdown */}
          <div className="flex flex-col gap-2">
            <label className="text-md text-[#282828] font-medium">Dealership type</label>
            <div className="relative">
              <select className="w-full bg-[#eee] rounded-full py-3 px-5 pr-10 text-sm text-[#282828] focus:outline-none appearance-none">
                <option>All</option>
                <option>Authorized Dealers</option>
                <option>Independent Dealers</option>
              </select>
              <FaChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555] pointer-events-none text-sm" />
            </div>
          </div>
        </div>

        {/* Search Button */}
        <Button className="mt-2 bg-[#7800B0] text-white font-medium rounded-full py-3 px-8 w-56 hover:bg-[white] border-2 border-[#7800B0] hover:text-[#7800B0] transition-all">
          Search
        </Button>
      </div>
    </div>
  );
}