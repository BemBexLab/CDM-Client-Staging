import Image from "next/image"

interface CarListing {
  id: number
  image: string
  name: string
  details: string
  price: string
  financing: string
  availability: {
    count: number
    status: string
  }
}

const carListings: CarListing[] = [
  {
    id: 1,
    image: "/PreNegociatedDeals/image (1).png",
    name: "2024 Mercedes-Benz EQB 300 4m",
    details: "EQB 300 4MATIC SUV",
    price: "From $335 per month",
    financing: "With $3,000 due at signing\n$0/Mo lease pymt, 36 mo lease term",
    availability: { count: 1, status: "Available" },
  },
  {
    id: 2,
    image: "/PreNegociatedDeals/image (1).png",
    name: "2024 Mercedes-Benz EQB 300 4m",
    details: "EQB 300",
    price: "From $500 per month",
    financing: "With $3,000 due at signing\n$0/Mo lease pymt, 36 mo at signup",
    availability: { count: 2, status: "Available" },
  },
  {
    id: 3,
    image: "/PreNegociatedDeals/image (1).png",
    name: "From $919 per month",
    details: "Next Edition AWD",
    price: "From $819 per month",
    financing: "With $3,000 due at signing\n$0/Mo lease pymt, 36 mo at signup",
    availability: { count: 1, status: "Available" },
  },
  {
    id: 4,
    image: "/PreNegociatedDeals/image (1).png",
    name: "2025 INFINITI QX55 LUXE AWD",
    details: "LUXE AWD",
    price: "From $659 per month",
    financing: "With $3,000 due at signing\n$0/Mo lease pymt, 36 mo at signup",
    availability: { count: 1, status: "Available" },
  },
  {
    id: 5,
    image: "/PreNegociatedDeals/image (1).png",
    name: "2025 Toyota Tacoma TRD sport 4m",
    details: "TRD Sport Double Cab 4 Wheel Dr",
    price: "From $519 per month",
    financing: "With $3,000 due at signing\n$0/Mo lease pymt, 36 mo at signup",
    availability: { count: 1, status: "Available" },
  },
  {
    id: 6,
    image: "/PreNegociatedDeals/image (1).png",
    name: "2025 Audi Q6 e—tron Premium",
    details: "Premium AWD",
    price: "From $642 per month",
    financing: "With $3,000 due at signing\n$0/Mo lease pymt, 36 mo at signup",
    availability: { count: 2, status: "Available" },
  },
  {
    id: 7,
    image: "/PreNegociatedDeals/image (1).png",
    name: "2025 BMW X5 M60i",
    details: "M60i Sports Activity Vehicle",
    price: "From $1,162 per month",
    financing: "With $3,000 due at signing\nWith manufacturer's 36 mo at signup",
    availability: { count: 1, status: "Available" },
  },
  {
    id: 8,
    image: "/PreNegociatedDeals/image (1).png",
    name: "2024 Mercedes-Benz EQE 500 S...",
    details: "EQE 500 4MATIC Sedan",
    price: "From $565 per month",
    financing: "With $3,000 due at signing\n$0/Mo lease pymt, 36 mo at signup",
    availability: { count: 1, status: "Available" },
  },
  {
    id: 9,
    image: "/PreNegociatedDeals/image (1).png",
    name: "2024 Mercedes-Benz EQE 350+ S...",
    details: "EQE 350+ Sedan",
    price: "From $423 per month",
    financing: "With $3,000 due at signing\n$0/Mo lease pymt, 36 mo at signup",
    availability: { count: 1, status: "Available" },
  },
  {
    id: 10,
    image: "/PreNegociatedDeals/image (1).png",
    name: "2025 Mercedes-Benz GLE 450+ 4m",
    details: "GLE 450+ 4MATIC SUV",
    price: "From $599 per month",
    financing: "With $3,000 due at signing\n$0/Mo lease pymt, 36 mo at signup",
    availability: { count: 2, status: "Available" },
  },
  {
    id: 11,
    image: "/PreNegociatedDeals/image (1).png",
    name: "2025 Mercedes-Benz GLE 450 4m",
    details: "GLE 450 4MATIC SUV",
    price: "From $947 per month",
    financing: "With $3,000 due at signing\n$0/Mo lease pymt, 36 mo at signup",
    availability: { count: 1, status: "Available" },
  },
  {
    id: 12,
    image: "/PreNegociatedDeals/image (1).png",
    name: "2025 Kia K4 EX",
    details: "EX FWD",
    price: "From $365 per month",
    financing: "With $3,000 due at signing\n$0/Mo lease pymt, 36 mo at signup",
    availability: { count: 1, status: "Available" },
  },
]

export default function DemoCarListings() {
  return (
    <div className="max-w-[1300px] mx-auto p-4 m-10 ">
      {/* Filter Button */}
      <div className="mb-6">
         <button className="flex items-center gap-2 text-[#7800B0] font-semibold text-xl">
      {/* Replace with Image component */}
      <div className="relative w-7 h-7">
        <Image
          src="/PreNegociatedDeals/mage_filter-fill.png" // Replace with the correct image path
          alt="Filter"
          layout="fill"
          objectFit="contain"
        />
      </div>
      Filter
    </button>
      </div>

      {/* Car Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {carListings.map((car) => (
          <div key={car.id} className=" rounded-xl border border-[#EEEEEE] overflow-hidden hover:shadow-lg">
            {/* Availability Badge */}
            <div className="p-3 pb-0">
              <span className="inline-flex items-center text-md font-semibold text-[#7800B0]">
                {car.availability.count} {car.availability.status}
              </span>
            </div>

            {/* Car Image */}
            <div className="px-3 pb-3">
              <div className="aspect-[4/3] relative">
                <Image src={car.image || "/placeholder.svg"} alt={car.name} fill className="object-contain " />
              </div>
            </div>

            {/* Car Details */}
            <div className="px-3 ">
             <div>
                 <h3 className="font-semibold text-md text-[#282828] mb-1 leading-tight text-center">{car.name}</h3>
              <p className="text-xs text-[#282828]  text-center">{car.details}</p>
             </div>
            
               <div className="bg-black w-full h-[0.5px] my-4"/>

              {/* Pricing */}
              <div className="space-y-1 text-center mb-2">
                <p className="font-semibold text-md text-[#282828]">{car.price}</p>
                <p className="text-xs text-[#282828] leading-tight whitespace-pre-line">{car.financing}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
