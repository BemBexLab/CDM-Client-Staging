"use client";
import { FC } from "react";
import { CarListing } from "@/app/Data/NewCarData";

// Progress Circle component
interface TailwindProgressCircleProps {
  value: number;
  max?: number;
}
const TailwindProgressCircle: FC<TailwindProgressCircleProps> = ({
  value,
  max = 10,
}) => {
  const percent = value / max;
  const deg = Math.round(percent * 360);

  return (
    <div className="relative w-76 h-76 flex items-center justify-center">
      <div
        className="w-72 h-72 rounded-full rotate-180"
        style={{
          background: `conic-gradient(#7800B0 ${deg}deg, #e5e5e5 ${deg}deg 360deg)`,
        }}
      ></div>
      <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-white rounded-full -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center">
        <div className="text-5xl font-bold text-[#7800B0] leading-none">
          {value}
        </div>
        <div className="text-gray-700 font-medium mt-1 text-lg">out of 10</div>
        <div className="text-gray-500 text-md">expert review</div>
      </div>
    </div>
  );
};

interface CarArchiveHero3Props {
  car: CarListing;
}

export default function CarArchiveHero3({ car }: CarArchiveHero3Props) {
  // Convert expertreviews object to array of { label, value }
  const criteria = Object.entries(car.expertreviews).map(([label, value]) => ({
    label,
    value: Number(value),
  }));

  const MAX = 10;
  const average =
    parseFloat(
      (
        criteria.reduce((acc, c) => acc + c.value, 0) / criteria.length
      ).toFixed(1)
    );

  return (
    <section className="w-full flex justify-center py-10 lg:px-30">
      <div className="bg-white rounded-2xl shadow-sm p-8 w-full flex flex-col md:flex-row items-center gap-8">
        {/* Left: Criteria */}
        <div className="flex-1 w-full">
          <h3 className="text-2xl font-semibold text-black mb-10">
            Expert Review
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-12">
            {criteria.map((item) => (
              <div className="flex items-center gap-4" key={item.label}>
                <div className="flex-1">
                  <div className="text-[15px] text-black mb-1">
                    {item.label}
                  </div>
                  <div className="w-full h-3 rounded-full bg-gray-200 relative overflow-hidden">
                    <div
                      className="h-3 rounded-full bg-[#7800B0] absolute top-0 left-0"
                      style={{
                        width: `${(item.value / MAX) * 100}%`,
                        transition: "width 0.5s",
                      }}
                    />
                  </div>
                </div>
                <span className="ml-2 text-black font-semibold text-[15px] w-10 text-right">
                  {item.value}/10
                </span>
              </div>
            ))}
          </div>
        </div>
        {/* Right: Tailwind Progress Circle */}
        <div className="flex items-center justify-center w-[330px] h-[330px]">
          <TailwindProgressCircle value={average} max={MAX} />
        </div>
      </div>
    </section>
  );
}
