// carData.ts

export interface PNLCarListing {
  id: number;
  image: string;
  name: string;
  details: string;
  price: string;
  financing: string;
  availability: {
    count: number;
    status: string;
  };
  color: string;
  dealDuration: string;
  mileage: string;
  amountDue: string;
  discount: string;
  msrp: string;
  time: string;
  interiorColor: string;
  location: string;
  availableTo: string;
  vehicleNotes: string;
  options: string[];
  vendorNotes: string;
  
}

export const PNLcarListings: PNLCarListing[] = [
  {
    id: 1,
    image: "/PreNegociatedDeals/image (1).png",
    name: "2024 Mercedes-Benz EQB 300 4m",
    details: "EQB 300 4MATIC SUV",
    price: "$335",
    financing: "With $3,000 due at signing\n$0/Mo lease pymt, 36 mo lease term",
    availability: { count: 1, status: "Available" },
    color: "Night Black (Black)",
    dealDuration: "30",
    mileage: "7500",
    amountDue: "3000",
    discount: "34.0",
    msrp: "66,xxx",
    time: "New",
    interiorColor: "Black",
    location: "Arizona",
    availableTo: "All States",
    vehicleNotes: "Nationwide Shipping Available on Select Vehicles",
    options: ["Roof Window", "Dual", "Electric"],
    vendorNotes: "Nationwide Shipping Available on Select Vehicles",


  },
  {
    id: 2,
    image: "/PreNegociatedDeals/image (1).png",
    name: "2024 Mercedes-Benz EQB 300 4m",
    details: "EQB 300",
    price: "$500",
    financing: "With $3,000 due at signing\n$0/Mo lease pymt, 36 mo at signup",
    availability: { count: 2, status: "Available" },
    color: "Black",
    dealDuration: "30",
    mileage: "7500",
    amountDue: "3000",
    discount: "34.0",
    msrp: "66,xxx",
    time: "New",
    interiorColor: "Black",
    location: "Arizona",
    availableTo: "All States",
    vehicleNotes: "Nationwide Shipping Available on Select Vehicles",
    options: ["Roof Window", "Dual", "Electric"],
    vendorNotes: "Nationwide Shipping Available on Select Vehicles",
  },
  {
    id: 3,
    image: "/PreNegociatedDeals/image (1).png",
    name: "$919",
    details: "Next Edition AWD",
    price: "$819",
    financing: "With $3,000 due at signing\n$0/Mo lease pymt, 36 mo at signup",
    availability: { count: 1, status: "Available" },
    color: "Black",
    dealDuration: "30",
    mileage: "7500",
    amountDue: "3000",
    discount: "34.0",
    msrp: "66,xxx",
    time: "New",
    interiorColor: "Black",
    location: "Arizona",
    availableTo: "All States",
    vehicleNotes: "Nationwide Shipping Available on Select Vehicles",
    options: ["Roof Window", "Dual", "Electric"],
    vendorNotes: "Nationwide Shipping Available on Select Vehicles",
  },
  {
    id: 4,
    image: "/PreNegociatedDeals/image (1).png",
    name: "2025 INFINITI QX55 LUXE AWD",
    details: "LUXE AWD",
    price: "$659",
    financing: "With $3,000 due at signing\n$0/Mo lease pymt, 36 mo at signup",
    availability: { count: 1, status: "Available" },
    color: "Black",
    dealDuration: "30",
    mileage: "7500",
    amountDue: "3000",
    discount: "34.0",
    msrp: "66,xxx",
    time: "New",
    interiorColor: "Black",
    location: "Arizona",
    availableTo: "All States",
    vehicleNotes: "Nationwide Shipping Available on Select Vehicles",
    options: ["Roof Window", "Dual", "Electric"],
    vendorNotes: "Nationwide Shipping Available on Select Vehicles",
  },
  // Add remaining car listings...
];
