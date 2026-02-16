import React from "react"


import { Check } from "lucide-react"

type VehicleRow = {
  name: string
  avgPrice: string
  last30: string
  last90: string
  yoy: string
  verified?: boolean
}

type VehicleSection = {
  label?: string
  rows: VehicleRow[]
}

const tableData: VehicleSection[] = [
  {
    rows: [
      {
        name: "Certified/Verified",
        avgPrice: "$27,754",
        last30: "+2.25%",
        last90: "+0.76%",
        yoy: "-12%",
        verified: true,
      },
    ],
  },
  {
    label: "Body style",
    rows: [
      {
        name: "Convertible",
        avgPrice: "$36,035",
        last30: "-0.49%",
        last90: "+0.88%",
        yoy: "-12%",
      },
      {
        name: "Coupe",
        avgPrice: "$30,906",
        last30: "-0.35%",
        last90: "+0.27%",
        yoy: "+0.53%",
      },
      {
        name: "Crossover",
        avgPrice: "$32,642",
        last30: "-0.7%",
        last90: "-0.6%",
        yoy: "-0%",
        verified: true,
      },
      {
        name: "Hatchback",
        avgPrice: "$24,505",
        last30: "+0.82%",
        last90: "+1.8%",
        yoy: "-3.84%",
      },
      {
        name: "Minivan",
        avgPrice: "$42,492",
        last30: "-0.25%",
        last90: "+0.05%",
        yoy: "-0.07%",
      },
      {
        name: "Pickup Truck",
        avgPrice: "$49,524",
        last30: "-0.7%",
        last90: "+0.7%",
        yoy: "-0.5%",
      },
      {
        name: "SUV",
        avgPrice: "$40,638",
        last30: "-0.5%",
        last90: "+0.06%",
        yoy: "-0.5%",
      },
      {
        name: "Sedan",
        avgPrice: "$30,076",
        last30: "+0.03%",
        last90: "+0.35%",
        yoy: "-0.07%",
      },
      {
        name: "Van",
        avgPrice: "$36,877",
        last30: "+0.04%",
        last90: "+1.5%",
        yoy: "-6.04%",
      },
      {
        name: "Wagon",
        avgPrice: "$35,996",
        last30: "-0.3%",
        last90: "-0.5%",
        yoy: "+1.02%",
      },
    ],
  },
  {
    label: "Make",
    rows: [
      {
        name: "Acura",
        avgPrice: "$32,587",
        last30: "+1.5%",
        last90: "+0.03%",
        yoy: "-0.07%",
      },
      {
        name: "Alfa Romeo",
        avgPrice: "$42,659",
        last30: "+0.56%",
        last90: "+0.49%",
        yoy: "-0.7%",
      },
      {
        name: "Aston Martin",
        avgPrice: "$176,907",
        last30: "+1.27%",
        last90: "+0.01%",
        yoy: "-5.5%",
      },
      {
        name: "Audi",
        avgPrice: "$39,760",
        last30: "-0.6%",
        last90: "+0.45%",
        yoy: "-1%",
      },
      {
        name: "BMW",
        avgPrice: "$37,203",
        last30: "+1.9%",
        last90: "+0.04%",
        yoy: "-3.93%",
      },
      {
        name: "Bentley",
        avgPrice: "$178,716",
        last30: "+1.64%",
        last90: "+1.5%",
        yoy: "-8.65%",
      },
      {
        name: "Buick",
        avgPrice: "$30,410",
        last30: "+1.44%",
        last90: "+0.3%",
        yoy: "10.6%",
      },
      {
        name: "Cadillac",
        avgPrice: "$50,490",
        last30: "-0.4%",
        last90: "+0.02%",
        yoy: "-3.71%",
      },
      {
        name: "Chevrolet",
        avgPrice: "$37,235",
        last30: "-0.07%",
        last90: "-0.3%",
        yoy: "-0.5%",
      },
    ],
  },
]

export default function VehiclePricingTable() {
  return (
    <div className="max-w-7xl mx-auto p-4 md:mt-10">
      <div className="border rounded-md overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#EFE3F5] border-b">
              <th className="py-3 px-4 text-left font-medium text-[#7800B0] w-1/3">Make/Style</th>
              <th className="py-3 px-4 text-left font-medium text-gray-600">Avg Price</th>
              <th className="py-3 px-4 text-left font-medium text-gray-600">Last 30 days</th>
              <th className="py-3 px-4 text-left font-medium text-gray-600">Last 90 days</th>
              <th className="py-3 px-4 text-left font-medium text-gray-600">Year over Year</th>
            </tr>
          </thead>
          <tbody>
            {tableData.map((section, index) => (
              <React.Fragment key={index}>
                {section.label && (
                  <tr className="bg-[#EFE3F5]">
                    <td colSpan={5} className="py-2 px-4 font-medium text-purple-900">
                      {section.label}
                    </td>
                  </tr>
                )}
                {section.rows.map((row, i) => (
                  <tr className="border-b" key={i}>
                    <td className="py-3 px-4 flex items-center gap-2">
                      <div className="w-4 h-4 border text-black rounded flex items-center justify-center">
                        {row.verified && <Check className="w-3 h-3 text-purple-600" />}
                      </div>
                      <span className="text-black">{row.name}</span>
                    </td>
                    <td className="py-3 px-4 font-medium text-black">{row.avgPrice}</td>
                    <td className={`py-3 px-4 ${row.last30.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>{row.last30}</td>
                    <td className={`py-3 px-4 ${row.last90.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>{row.last90}</td>
                    <td className={`py-3 px-4 ${row.yoy.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>{row.yoy}</td>
                  </tr>
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
