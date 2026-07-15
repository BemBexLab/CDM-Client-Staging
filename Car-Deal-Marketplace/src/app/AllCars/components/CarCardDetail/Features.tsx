// "use client";

// import Image from "next/image";
// import { VscLinkExternal } from "react-icons/vsc";
// import { FaLocationDot } from "react-icons/fa6";
// import { IoMdCall } from "react-icons/io";
// import Link from "next/link";

// /** ===== Types aligned with your Prisma models ===== */
// type Dealer = {
//   id: string;
//   name: string;
//   email?: string;
//   phone?: string | null;
//   profileImage?: string | null;
// };

// type Overview = {
//   trim: string;
//   condition: string;
//   vin: string;
//   stockNumber: string;
//   bodyType: string;
// };

// type FuelEconomy = {
//   tankSize: string;
//   city: string;
//   highway: string;
//   combined: string;
// };

// type Measurements = {
//   doors: string;
//   frontLegroom: string;
//   backLegroom: string;
//   cargoVolume: string;
// };

// type History = {
//   accidentCount: number;
//   ownerCount: number;
//   hasCleanTitle: boolean;
// };

// type SafetyRatings = {
//   overall: number;
//   side: number;
//   frontal: number;
//   rollover: number;
// };

// export type ListingWithDealer = {
//   id: string;
//   dealerId: string;
//   dealer?: Dealer; // optional in case API doesn't include it
//   title: string;
//   year: number;
//   make: string;
//   model: string;
//   price: number;
//   averageprice: number;
//   originalPrice: string;
//   mileage: string;
//   engine: string;
//   horsepower: string;
//   drivetrain: string;
//   transmission: string;
//   fuelType: string;
//   mpg: string;
//   exteriorColor: string;
//   interiorColor: string;

//   overview: Overview;
//   fuelEconomy: FuelEconomy;
//   measurements: Measurements;

//   safety: string[];
//   options: string[];
//   location: string;
//   images?: string[];
//   isFavorited?: boolean;
//   deal: string;
//   dealerRating?: number;
//   dealerReviewCount?: number;
//   dealAmountBelowMarket?: string;
//   sponsored?: string;
//   features?: string;

//   history: History;
//   safetyRatings: SafetyRatings;
// };

// const StarRating = ({ rating }: { rating: number }) => (
//   <span className="inline-flex">
//     {[1, 2, 3, 4, 5].map((i) => (
//       <svg
//         key={i}
//         className={`w-5 h-5 ${i <= rating ? "text-[#7800B0]" : "text-gray-300"}`}
//         fill="currentColor"
//         viewBox="0 0 20 20"
//       >
//         <polygon points="10,1 12.59,6.51 18.51,7.27 14,11.46 15.18,17.27 10,14.14 4.82,17.27 6,11.46 1.49,7.27 7.41,6.51" />
//       </svg>
//     ))}
//   </span>
// );

// export default function CarDetailsSection({ car }: { car: ListingWithDealer }) {
//   const price = Number(car.price);
//   const average = Number(car.averageprice);

//   // Clamp distance to ±40% so markers don’t go off edge
//   const MAX_OFFSET = 0.4;
//   const priceOffset = (() => {
//     if (!price || !average) return 0;
//     let diff = (price - average) / average;
//     if (diff < -MAX_OFFSET) diff = -MAX_OFFSET;
//     if (diff > MAX_OFFSET) diff = MAX_OFFSET;
//     return diff;
//   })();

//   // Safe dealer values (avoid undefined at runtime + satisfy TS)
//   const dealerName = car.dealer?.name ?? "Unknown Dealer";
//   const dealerPhone = car.dealer?.phone ?? "";
//   const dealerImage = car.dealer?.profileImage ?? "/default-avatar-profile-icon-social-media-user-image-gray-blank-silhouette-vector-illustration-305503988.webp";
//   const dealerId = car.dealer?.id;

//   return (
//     <div className=" md:mx-10 lg:mx-24 p-6 grid grid-cols-1 md:grid-cols-5  text-sm text-gray-800">
//       {/* Left Section */}
//       <div className="col-span-5 md:col-span-3 space-y-10">
//         {/* Features */}
//         <div>
//           <h2 className="font-semibold text-2xl mb-6">Features</h2>
//           <div className="grid grid-cols-2 sm:grid-cols-2 gap-8 text-black text-[15px] font-semibold">
//             {/* Mileage */}
//             <div className="flex items-center gap-2">
//               <Image
//                 src="/AllCars/icons/icon-total-mileage_40eabb5c87e87bc447dfc14f55bbd575bfdb10a978c61a1fb1fad87148f15721 1.png"
//                 alt="Mileage"
//                 width={40}
//                 height={40}
//               />
//               <span>
//                 <div>Mileage</div>
//                 <div>{car.mileage} mi</div>
//               </span>
//             </div>
//             {/* Drivetrain */}
//             <div className="flex items-center gap-2">
//               <Image
//                 src="/AllCars/icons/icon-drivetrain_f0804c486a5d4f46774c035ebc48bfe4e09be5d96eaca300ba5dd49c45695531 1.png"
//                 alt="Drivetrain"
//                 width={50}
//                 height={50}
//               />
//               <span>
//                 <div>Drivetrain</div>
//                 <div>{car.drivetrain}</div>
//               </span>
//             </div>
//             {/* Exterior Color */}
//             <div className="flex items-center gap-2">
//               <Image
//                 src="/AllCars/icons/icon-exterior-color_96d64c303267dc97432a987c99f59c5c07c5f4f97d71790738e3c0b72cb534c9 1.png"
//                 alt="Exterior color"
//                 width={40}
//                 height={40}
//               />
//               <span>
//                 <div>Exterior color</div>
//                 <div>{car.exteriorColor}</div>
//               </span>
//             </div>
//             {/* Interior Color */}
//             <div className="flex items-center gap-2">
//               <Image
//                 src="/AllCars/icons/icon-interior-color_4cf9c7f3fdb85e34a8120d38cc38aa9f5c5ed930d542e09979003b0bb79e2483 1.png"
//                 alt="Interior color"
//                 width={40}
//                 height={40}
//               />
//               <span>
//                 <div>Interior color</div>
//                 <div>{car.interiorColor}</div>
//               </span>
//             </div>
//             {/* MPG */}
//             <div className="flex items-center gap-2">
//               <Image
//                 src="/AllCars/icons/icon-mpg_47b900286e3916c35a0240c10739bc579fe182dbe3fd64fabeefe9d3071cbd73 1.png"
//                 alt="MPG"
//                 width={40}
//                 height={40}
//               />
//               <span>
//                 <div>MPG</div>
//                 <div>{car.mpg} MPG</div>
//               </span>
//             </div>
//             {/* Engine */}
//             <div className="flex items-center gap-2">
//               <Image
//                 src="/AllCars/icons/icon-engine_340b2adb88d16921896d3f1abbcea040c44f353cd3121297cbbb460336dcc3bf 1.png"
//                 alt="Engine"
//                 width={40}
//                 height={40}
//               />
//               <span>
//                 <div>Engine</div>
//                 <div>{car.engine}</div>
//               </span>
//             </div>
//             {/* Fuel Type */}
//             <div className="flex items-center gap-2">
//               <Image
//                 src="/AllCars/icons/icon-fuel-type_670bab1e0b56aac2d6635a5cb353099061396d70dca9c904ed4d5cf16c704c58 1.png"
//                 alt="Fuel Type"
//                 width={40}
//                 height={40}
//               />
//               <span>
//                 <div>Fuel type</div>
//                 <div>{car.fuelType}</div>
//               </span>
//             </div>
//             {/* Transmission */}
//             <div className="flex items-center gap-2">
//               <Image
//                 src="/AllCars/icons/icon-transmission_6d95c32965c640395c6e92981701da6de13a781ab863ce0c190e8a84fb2e5754 1.png"
//                 alt="Transmission"
//                 width={40}
//                 height={40}
//               />
//               <span>
//                 <div>Transmission</div>
//                 <div>{car.transmission}</div>
//               </span>
//             </div>
//           </div>
//         </div>

//         {/* Overview */}
//         <div>
//           <h2 className="font-semibold text-2xl mb-6">Overview</h2>
//           <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 text-black text-[15px] font-semibold">
//             <span>
//               <span className="text-[#7800B0]">Make:</span> {car.make}
//             </span>
//             <span>
//               <span className="text-[#7800B0]">Interior color:</span> {car.interiorColor}
//             </span>
//             <span>
//               <span className="text-[#7800B0]">Model:</span> {car.model}
//             </span>
//             <span>
//               <span className="text-[#7800B0]">Mileage:</span> {car.mileage} mi
//             </span>
//             <span>
//               <span className="text-[#7800B0]">Year:</span> {car.year}
//             </span>
//             <span>
//               <span className="text-[#7800B0]">Condition:</span> {car.overview.condition}
//             </span>
//             <span>
//               <span className="text-[#7800B0]">Trim:</span> {car.overview.trim}
//             </span>
//             <span>
//               <span className="text-[#7800B0]">VIN:</span> {car.overview.vin}
//             </span>
//             <span>
//               <span className="text-[#7800B0]">Body type:</span> {car.overview.bodyType}
//             </span>
//             <span>
//               <span className="text-[#7800B0]">Stock number:</span> {car.overview.stockNumber}
//             </span>
//             <span>
//               <span className="text-[#7800B0]">Exterior color:</span> {car.exteriorColor}
//             </span>
//           </div>
//         </div>

//         {/* Fuel Economy */}
//         <div>
//           <h2 className="font-semibold text-2xl mb-6">Fuel Economy</h2>
//           <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 text-black text-[15px] font-semibold">
//             <span>
//               <span className="text-[#7800B0]">Fuel tank size:</span> {car.fuelEconomy.tankSize} gal
//             </span>
//             <span>
//               <span className="text-[#7800B0]">Highway gas mileage:</span> {car.fuelEconomy.highway} MPG
//             </span>
//             <span>
//               <span className="text-[#7800B0]">Combined gas mileage:</span> {car.fuelEconomy.combined} MPG
//             </span>
//             <span>
//               <span className="text-[#7800B0]">Fuel type:</span> {car.fuelType}
//             </span>
//             <span>
//               <span className="text-[#7800B0]">City gas mileage:</span> {car.fuelEconomy.city} MPG
//             </span>
//           </div>
//         </div>

//         {/* Performance */}
//         <div>
//           <h2 className="font-semibold text-2xl mb-6">Performance</h2>
//           <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 text-black text-[15px] font-semibold">
//             <span>
//               <span className="text-[#7800B0]">Transmission:</span> {car.transmission}
//             </span>
//             <span>
//               <span className="text-[#7800B0]">Engine:</span> {car.engine}
//             </span>
//             <span>
//               <span className="text-[#7800B0]">Drivetrain:</span> {car.drivetrain}
//             </span>
//             <span>
//               <span className="text-[#7800B0]">Horsepower:</span> {car.horsepower}
//             </span>
//           </div>
//         </div>

//         {/* Safety */}
//         <div>
//           <h2 className="font-semibold text-2xl mb-6">Safety</h2>
//           <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 text-[#7800B0] text-[20px] font-semibold">
//             <span className="items-center flex">
//               <span className="text-black text-[15px]">NHTSA overall safety rating:</span>
//               <StarRating rating={car.safetyRatings.overall} />
//             </span>
//             <span className="items-center flex">
//               <span className="text-black text-[15px]">NHTSA side crash rating:</span>
//               <StarRating rating={car.safetyRatings.side} />
//             </span>
//             <span className="items-center flex">
//               <span className="text-black text-[15px]">NHTSA frontal crash rating:</span>
//               <StarRating rating={car.safetyRatings.frontal} />
//             </span>
//             <span className="items-center flex">
//               <span className="text-black text-[15px]">NHTSA rollover rating:</span>
//               <StarRating rating={car.safetyRatings.rollover} />
//             </span>
//             {/* Dynamic Safety Items */}
//             {(car.safety ?? []).map((item: string, idx: number) => (
//               <span key={idx} className="text-black text-[15px]">
//                 {item}
//               </span>
//             ))}
//           </div>
//         </div>

//         {/* Measurements */}
//         <div>
//           <h2 className="font-semibold text-2xl mb-6">Measurements</h2>
//           <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 text-black text-[15px] font-semibold">
//             <span>
//               <span className="text-[#7800B0] text-[15px]">Doors:</span>
//               {car.measurements.doors} Doors
//             </span>
//             <span>
//               <span className="text-[#7800B0] text-[15px]">Back legroom:</span>
//               {car.measurements.backLegroom} in
//             </span>
//             <span>
//               <span className="text-[#7800B0] text-[15px]">Front legroom:</span>
//               {car.measurements.frontLegroom} in
//             </span>
//             <span>
//               <span className="text-[#7800B0] text-[15px]">Cargo volume:</span>
//               {car.measurements.cargoVolume} cu ft
//             </span>
//           </div>
//         </div>

//         {/* Options */}
//         <div>
//           <h2 className="font-semibold text-2xl mb-6">Options</h2>
//           <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 text-[#7800B0] text-[20px] font-semibold">
//             {(car.options ?? []).map((item: string, idx: number) => (
//               <span key={idx} className="text-black text-[15px]">
//                 {item}
//               </span>
//             ))}
//           </div>
//         </div>

//         {/* How It Works */}
//         <div className="mt-12 space-y-8">
//           <h2 className="font-semibold text-2xl">Ready To Buy? Here’s How It Works.</h2>

//           <div className="space-y-6">
//             {/* Step 1 */}
//             <div className="flex items-start gap-4">
//               <Image src="/AllCars/icons/la_donate.png" alt="Deal Icon" width={36} height={36} />
//               <div className="text-sm sm:text-[15px]">
//                 <p className="font-semibold">
//                   1. Build your deal{" "}
//                   <a href="#" className="text-[#7800B0] underline">
//                     Start now
//                   </a>
//                 </p>
//                 <p className="text-black">Find financing options, value your trade-in, and choose service and protection plans.</p>
//               </div>
//             </div>

//             {/* Step 2 */}
//             <div className="flex items-start gap-4">
//               <Image src="/AllCars/icons/prime_car.png" alt="Car Icon" width={36} height={36} />
//               <div className="text-sm sm:text-[15px]">
//                 <p className="font-semibold">2. Reserve your car</p>
//                 <p className="text-black">Confirm your reservation with a refundable deposit.</p>
//               </div>
//             </div>

//             {/* Step 3 */}
//             <div className="flex items-start gap-4">
//               <Image src="/AllCars/icons/uiw_date.png" alt="Calendar Icon" width={36} height={36} />
//               <div className="text-sm sm:text-[15px]">
//                 <p className="font-semibold">3. Choose a pick up time</p>
//                 <p className="text-black">Schedule a time to get your new car at the dealership.</p>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* History */}
//         <div className="mt-12">
//           <h2 className="font-semibold text-2xl mb-6">History</h2>
//           <div className="space-y-4 max-w-[400px]">
//             {/* Clean title */}
//             <div className="flex items-center gap-3 p-2 px-5 bg-[#EFE3F5] rounded-3xl">
//               <Image src="/AllCars/icons/Group (1).png" alt="Check Icon" width={34} height={34} className="w-8 h-8" />
//               <div className="text-[15px]">
//                 <div className="text-black font-semibold">
//                   {car.history.hasCleanTitle ? "Clean title" : "Title issue reported"}
//                 </div>
//                 <div className="text-sm text-gray-600">
//                   {car.history.hasCleanTitle ? "No issues reported." : "Title issues reported."}
//                 </div>
//               </div>
//             </div>

//             {/* Accident report */}
//             <div className="flex items-center gap-3 p-2 px-5 bg-[#EFE3F5] rounded-3xl">
//               <Image src="/AllCars/icons/Group (1).png" alt="Check Icon" width={34} height={34} className="w-8 h-8" />
//               <div className="text-[15px]">
//                 <div className="text-black font-semibold">
//                   {car.history.accidentCount} accident{car.history.accidentCount !== 1 ? "s" : ""} reported
//                 </div>
//                 <div className="text-sm text-gray-600">
//                   {car.history.accidentCount === 0
//                     ? "No accidents or damage reported."
//                     : `${car.history.accidentCount} incident(s) on record.`}
//                 </div>
//               </div>
//             </div>

//             {/* Previous owners */}
//             <div className="flex items-center gap-3 p-2 px-5 bg-[#EFE3F5] rounded-3xl">
//               <Image src="/AllCars/icons/ic_twotone-sync-problem.png" alt="Owner Icon" width={34} height={34} className="w-8 h-8" />
//               <div className="text-[15px]">
//                 <div className="text-black font-semibold">
//                   {car.history.ownerCount} previous owner{car.history.ownerCount !== 1 ? "s" : ""}
//                 </div>
//                 <div className="text-sm text-gray-600">
//                   Vehicle has {car.history.ownerCount} previous owner{car.history.ownerCount !== 1 ? "s" : ""}.
//                 </div>
//               </div>
//             </div>
//           </div>

//           <p className="mt-4 text-sm text-black">
//             <div className="flex items-center">
//               <div className="font-semibold">Save 20% on the full AutoCheck vehicle history report. </div>
//               <div>
//                 <VscLinkExternal className="text-[#7800B0]" />
//               </div>
//             </div>
//             <div className="flex items-center">
//               <div className="font-semibold">Check for open recalls</div>
//               <div>
//                 <VscLinkExternal className="text-[#7800B0]" />
//               </div>
//             </div>
//           </p>
//         </div>

//         {/* Pricing */}
//         <div className="relative w-full h-44">
//           {/* Horizontal bar */}
//           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 bg-black h-1.5 w-11/12 rounded-full"></div>

//           {/* Price marker (dynamic position) */}
//           <div
//             className="absolute bottom-1/2 flex flex-col items-center transition-all duration-500"
//             style={{
//               left: `calc(50% + ${priceOffset * 100}% )`,
//               transform: "translateX(-50%)",
//             }}
//           >
//             <div className="text-[#7800B0] font-bold text-2xl">${car.price}</div>
//             <div className="flex items-center text-green-600 font-semibold text-sm mt-1">
//               <svg
//                 className="w-4 h-4 text-green-600 mr-1"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2"
//                 viewBox="0 0 24 24"
//               >
//                 <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
//               </svg>
//               <span>{car.deal}</span>
//             </div>
//             <div className="bg-black w-[2px] h-4 my-0.5"></div>
//             <div className="h-3 w-3 bg-black rounded-full"></div>
//           </div>

//           {/* Average market price marker (always center) */}
//           <div className="absolute left-1/2 top-1/2 -translate-x-1/2 flex flex-col items-center">
//             <div className="h-3 w-3 bg-black rounded-full"></div>
//             <div className="bg-black w-[2px] h-4 my-0.5"></div>
//             <div className="font-bold">${car.averageprice}</div>
//             <div className="text-sm text-gray-600 mt-1">Avg. market price (IMV)</div>
//           </div>
//         </div>

//         {/* Estimated Financing */}
//         <div className=" mx-auto mt-12 space-y-8">
//           <h2 className="font-semibold text-2xl mb-6">Estimate Financing</h2>

//           <div className="bg-[#EFE3F5] rounded-xl p-8  text-center">
//             <p className="text-black font-semibold text-xl">Your estimated payment is</p>
//             <div className="flex items-baseline justify-center">
//               <div className="text-7xl font-bold mt-2">$0</div>
//               <p className="text-sm text-black font-medium">/mo est</p>
//             </div>
//             <p className="text-md font-semibold text-black mt-2">18.44% Dealer APR</p>
//           </div>

//           <div>
//             <div className="flex justify-between items-center mb-1 font-semibold text-lg">
//               <span>Down payment</span>
//               <span className="text-[20px] border-2 border-black rounded-full px-8 py-0.5">0%</span>
//             </div>
//             <div className="bg-[#EBEBEB] rounded-full px-4 py-3 text-sm text-gray-500 font-semibold">$0</div>
//           </div>

//           <div>
//             <h3 className="font-semibold text-lg mb-2">Credit Score</h3>
//             <div className="flex flex-wrap gap-4 md:gap-12">
//               <button className="bg-[#7800B0] text-white text-sm px-5 py-1 md:px-12 md:py-3 rounded-full font-normal">
//                 Rebuilding <br /> &lt;640
//               </button>
//               <button className="bg-[#EBEBEB] text-gray-800 text-sm px-5 py-1 md:px-12 md:py-3 rounded-full font-normal">
//                 Fair <br /> 641-699
//               </button>
//               <button className="bg-[#EBEBEB] text-gray-800 text-sm px-5 py-1 md:px-12 md:py-3 rounded-full font-normal">
//                 Good <br /> 700-749
//               </button>
//               <button className="bg-[#EBEBEB] text-gray-800 text-sm px-5 py-1 md:px-12 md:py-3 rounded-full font-normal">
//                 Excellent <br /> 750-850
//               </button>
//             </div>
//           </div>

//           <div>
//             <h3 className="font-semibold text-sm mb-2">Loan Term</h3>
//             <div className="flex flex-wrap gap-4 md:gap-12">
//               <button className="bg-[#7800B0] text-white text-sm px-5 py-1  md:px-14 md:py-3 rounded-full font-normal">36 mo</button>
//               <button className="bg-[#EBEBEB] text-gray-800 text-sm px-8 py-2  md:px-14 md:py-3 rounded-full font-normal">48 mo</button>
//               <button className="bg-[#EBEBEB] text-gray-800 text-sm px-8 py-2  md:px-14 md:py-3 rounded-full font-normal">60 mo</button>
//               <button className="bg-[#EBEBEB] text-gray-800 text-sm px-8 py-2  md:px-14 md:py-3 rounded-full font-normal">72 mo</button>
//             </div>
//           </div>

//           <p className="text-sm text-black font-bold">
//             Sound good? Start your purchase to complete paperwork online before heading to the dealership.
//           </p>

//           <div className="flex flex-wrap gap-4 justify-center">
//             <button className="bg-[#7800B0] hover:bg-[#5e0093] text-white text-sm font-semibold px-6 py-2 rounded-full">Check Availability</button>
//             <button className="border-2 border-[#7800B0] text-[#7800B0] text-sm font-semibold px-6 py-2 rounded-full">
//               See finance & trade-in options
//             </button>
//           </div>

//           <p className="text-sm text-[#626262] text-start mt-6">
//             Estimated payments are for informational purposes only, and do not represent a financing offer or guarantee of credit from the seller.
//           </p>
//         </div>

//         {/* Dealer Info Section */}
//         <div className="mt-16 text-sm text-black">
//           <h2 className="font-semibold text-2xl mb-6">Dealer</h2>

//           <div className="">
//             <div className="flex items-center gap-4">
//               {/* Dynamic dealer profile image */}
//               <Image
//                 src={dealerImage}
//                 alt="Dealer Logo"
//                 width={170}
//                 height={170}
//                 className="object-contain"
//               />
//               <div className="border-l-1 border-gray-300 px-7">
//                 {/* Dynamic dealer name */}
//                 <h3 className="font-semibold text-[18px] mb-1">{dealerName}</h3>
//                 <p className="text-green-600 text-[15px] font-semibold mb-5">
//                   Open <span className="text-black">· Closes at 7:00 PM</span>
//                 </p>

//                 {/* Dynamic phone number */}
//                 <p className="text-[16px] font-medium mt-1 flex items-center gap-1 mb-3 underline">
//                   <IoMdCall size={25} className="text-[#7800B0]" />
//                   {dealerPhone ? (
//                     <a href={`tel:${dealerPhone}`} className="text-[#7800B0] font-semibold">
//                       {dealerPhone}
//                     </a>
//                   ) : (
//                     <span className="text-gray-600">N/A</span>
//                   )}
//                 </p>

//                 {/* Static location */}
//                 <p className="text-[16px] font-medium flex items-center gap-1 underline mb-5">
//                   <FaLocationDot size={22} className="text-[#7800B0]" />
//                   <a
//                     href="https://maps.google.com/?q=670+Burnside+Ave,+Inwood,+NY+11096"
//                     target="_blank"
//                     rel="noopener noreferrer"
//                     className="text-[#7800B0] font-semibold"
//                   >
//                     670 Burnside Ave, Inwood, NY 11096
//                   </a>
//                 </p>

//                 <div className="space-y-4 mt-2">
//                   {/* Dealer profile link only if we have an id */}
//                   {dealerId ? (
//                     <Link
//                       href={`/dealer-profile/${dealerId}`}
//                       className="flex items-center gap-1 text-[#7800B0] underline text-[15px] font-semibold"
//                     >
//                       View Profile <VscLinkExternal className="text-[#7800B0]" />
//                     </Link>
//                   ) : null}

//                   <a href="#" className="flex items-center gap-1 text-[#7800B0] underline text-[15px] font-semibold">
//                     Dealer website <VscLinkExternal className="text-[#7800B0]" />
//                   </a>
//                 </div>
//               </div>
//             </div>

//             {/* Reviews */}
//             <div className="pt-4 flex items-center justify-between">
//               <h3 className="font-semibold text-2xl mb-2">Dealer Reviews</h3>
//               <div className="flex items-center gap-2 text-[#7800B0]">
//                 <span className="text-lg font-bold">★</span>
//                 <span className="text-[20px] font-semibold text-black">{car.dealerRating || 0}</span>
//                 <a href="#" className="text-[15px] font-semibold text-[#7800B0] underline">
//                   ({car.dealerReviewCount || 0} reviews)
//                 </a>
//               </div>
//             </div>

//             {/* Description */}
//             <div className="pt-12 space-y-1">
//               <h3 className="font-semibold text-2xl mb-6">Dealer’s Description</h3>
//               <p className="text-[#7800B0] text-[18px] font-semibold">Additional Information</p>
//               <p className="text-[15px] text-gray-800">
//                 4 Cylinder Engine,ABS,4-Wheel Disc Brakes,A/C,A/T,Adaptive Cruise Control,Adjustable Steering Wheel,Security System,All
//                 Wheel Drive,Aluminum Wheels,AM/FM Stereo,Automatic Headlights,Auxiliary Audio Input,Back-Up Camera,Blind Spot
//                 Monitor,Brake Assist,Bucket Seats,Cargo Shade,Child Safety Locks,Climate...
//               </p>
//               <button className="mt-2 text-sm text-white bg-[#7800B0] font-semibold border border-[#7800B0] px-8 py-2 rounded-full hover:text-[#7800B0] hover:bg-transparent">
//                 Show full description
//               </button>
//             </div>

//             {/* Disclaimer */}
//             <div className="pt-12 space-y-1">
//               <h3 className="font-semibold text-2xl mb-6">Dealer’s Disclaimer</h3>
//               <p className="text-[13px] text-gray-800">
//                 The advertised prices are cash prices that do not require financing and trade in.
//               </p>
//               <p className="text-[#7800B0] text-[20px] font-semibold">Additional Information</p>
//               <button className="mt-2 text-sm text-[#7800B0] bg-transparent font-semibold border border-[#7800B0] px-8 py-2 rounded-full hover:text-white hover:bg-[#7800B0]">
//                 Show all reviews
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Right Section - Placeholder Image */}
//       <div className="col-span-5 md:col-span-2 flex justify-center max-md:mt-10 ">
//         <div className="bg-gray-100 w-full h-[600px] flex justify-center items-center rounded-xl">
//           <span className="text-gray-400 text-xl font-bold">AD</span>
//         </div>
//       </div>
//     </div>
//   );
// }

// "use client";

// import Image from "next/image";
// import { VscLinkExternal } from "react-icons/vsc";
// import { FaLocationDot } from "react-icons/fa6";
// import { IoMdCall } from "react-icons/io";
// import Link from "next/link";

// /** ===== Types aligned with your current Prisma models ===== */
// type Dealer = {
//   id: string;
//   name: string;
//   email?: string;
//   phone?: string | null;
//   profileImage?: string | null;
// };

// export type ListingWithDealer = {
//   id: string;
//   dealerId: string;
//   dealer?: Dealer;
//   year: number;
//   make: string;
//   model: string;
//   trim?: string | null;
//   type?: string | null;
//   engine?: string | null;
//   description?: string | null;
//   price: number;
//   mileage?: number | null;
//   condition?: string | null;
//   vin?: string | null;
//   locationCity?: string | null;
//   locationState?: string | null;
//   locationCountry?: string | null;
//   images?: string[];
//   status?: string;
//   createdAt: Date;
//   updatedAt: Date;
// };

// const StarRating = ({ rating }: { rating: number }) => (
//   <span className="inline-flex">
//     {[1, 2, 3, 4, 5].map((i) => (
//       <svg
//         key={i}
//         className={`w-5 h-5 ${i <= rating ? "text-[#7800B0]" : "text-gray-300"}`}
//         fill="currentColor"
//         viewBox="0 0 20 20"
//       >
//         <polygon points="10,1 12.59,6.51 18.51,7.27 14,11.46 15.18,17.27 10,14.14 4.82,17.27 6,11.46 1.49,7.27 7.41,6.51" />
//       </svg>
//     ))}
//   </span>
// );

// export default function CarDetailsSection({ car }: { car: ListingWithDealer }) {
//   const dealerName = car.dealer?.name ?? "Unknown Dealer";
//   const dealerPhone = car.dealer?.phone ?? "";
//   const dealerImage = car.dealer?.profileImage ?? "/default-avatar-profile-icon-social-media-user-image-gray-blank-silhouette-vector-illustration-305503988.webp";
//   const dealerId = car.dealer?.id;

//   return (
//     <div className=" md:mx-10 lg:mx-24 p-6 grid grid-cols-1 md:grid-cols-5  text-sm text-gray-800">
//       {/* Left Section */}
//       <div className="col-span-5 md:col-span-3 space-y-10">
//         {/* Overview */}
//         <div>
//           <h2 className="font-semibold text-2xl mb-6">Overview</h2>
//           <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 text-black text-[15px] font-semibold">
//             <span>
//               <span className="text-[#7800B0]">Make:</span> {car.make}
//             </span>
//             <span>
//               <span className="text-[#7800B0]">Model:</span> {car.model}
//             </span>
//             <span>
//               <span className="text-[#7800B0]">Year:</span> {car.year}
//             </span>
//             {car.trim && (
//               <span>
//                 <span className="text-[#7800B0]">Trim:</span> {car.trim}
//               </span>
//             )}
//             {car.condition && (
//               <span>
//                 <span className="text-[#7800B0]">Condition:</span> {car.condition}
//               </span>
//             )}
//             {car.vin && (
//               <span>
//                 <span className="text-[#7800B0]">VIN:</span> {car.vin}
//               </span>
//             )}
//             {car.mileage !== undefined && (
//               <span>
//                 <span className="text-[#7800B0]">Mileage:</span> {car.mileage} mi
//               </span>
//             )}
//           </div>
//         </div>

//         {/* Description */}
//         {car.description && (
//           <div>
//             <h2 className="font-semibold text-2xl mb-6">Description</h2>
//             <p className="text-[15px] text-gray-800">{car.description}</p>
//           </div>
//         )}

//         {/* Dealer Info Section */}
//         <div className="mt-16 text-sm text-black">
//           <h2 className="font-semibold text-2xl mb-6">Dealer</h2>
//           <div className="flex items-center gap-4">
//             <Image src={dealerImage} alt="Dealer Logo" width={170} height={170} className="object-contain" />
//             <div className="border-l-1 border-gray-300 px-7">
//               <h3 className="font-semibold text-[18px] mb-1">{dealerName}</h3>
//               <p className="text-green-600 text-[15px] font-semibold mb-5">
//                 Open <span className="text-black">· Closes at 7:00 PM</span>
//               </p>
//               <p className="text-[16px] font-medium mt-1 flex items-center gap-1 mb-3 underline">
//                 <IoMdCall size={25} className="text-[#7800B0]" />
//                 {dealerPhone ? (
//                   <a href={`tel:${dealerPhone}`} className="text-[#7800B0] font-semibold">{dealerPhone}</a>
//                 ) : (
//                   <span className="text-gray-600">N/A</span>
//                 )}
//               </p>

//               <p className="text-[16px] font-medium flex items-center gap-1 underline mb-5">
//                 <FaLocationDot size={22} className="text-[#7800B0]" />
//                 <a
//                   href="https://maps.google.com/?q=670+Burnside+Ave,+Inwood,+NY+11096"
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="text-[#7800B0] font-semibold"
//                 >
//                   670 Burnside Ave, Inwood, NY 11096
//                 </a>
//               </p>

//               <div className="space-y-4 mt-2">
//                 {dealerId && (
//                   <Link
//                     href={`/dealer-profile/${dealerId}`}
//                     className="flex items-center gap-1 text-[#7800B0] underline text-[15px] font-semibold"
//                   >
//                     View Profile <VscLinkExternal className="text-[#7800B0]" />
//                   </Link>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Right Section - Placeholder Image */}
//       <div className="col-span-5 md:col-span-2 flex justify-center max-md:mt-10 ">
//         <div className="bg-gray-100 w-full h-[600px] flex justify-center items-center rounded-xl">
//           <span className="text-gray-400 text-xl font-bold">AD</span>
//         </div>
//       </div>
//     </div>
//   );
// }

"use client";

import { useState, useRef } from "react";
import { createLead } from '@/lib/api';
import Image from "next/image";
import { VscLinkExternal } from "react-icons/vsc";
import { FaLocationDot } from "react-icons/fa6";
import { IoMdCall } from "react-icons/io";
import Link from "next/link";
import { FaCar, FaCalendar, FaTachometerAlt, FaGasPump, FaCogs, FaRoad, FaPalette, FaCheckCircle, FaTag, FaInfoCircle } from 'react-icons/fa';
import EstimatedFinancing from "./FinanceCalculator";
import { MdOutlineCall } from "react-icons/md";
import { BsChatLeftText } from "react-icons/bs";
import ServicesSection from "@/app/Shipping/components/ServicesSection";

type Dealer = {
  id: string;
  name: string;
  email?: string;
  phone?: string | null;
  profile_picture?: string | null;
  profilePicture?: string | null;
  address?: string | null;
  // some endpoints / DB still use the misspelled column
  adress?: string | null;
  fakePhone?: string | null;
  fake_phone?: string | null;
};

export type ListingWithDealer = {
  id: string;
  dealerId: string;
  dealer?: Dealer;
  year: number;
  make: string;
  model: string;
  trim?: string | null;
  type?: string | null;
  engine?: string | null;
  description?: string | null;
  price: number;
  mileage?: number | null;
  condition?: string | null;
  vin?: string | null;
  locationCity?: string | null;
  locationState?: string | null;
  locationCountry?: string | null;
  images?: string[];
  status?: string;
  createdAt: Date;
  updatedAt: Date;
};

// ===== HARD-CODED DATA FOR MISSING BACKEND FIELDS =====
const MOCK_FUEL_ECONOMY = {
  tankSize: "15.8",
  city: "28",
  highway: "39",
  combined: "32",
};

const MOCK_MEASUREMENTS = {
  doors: "4",
  frontLegroom: "42.1",
  backLegroom: "38.0",
  cargoVolume: "15.1",
};

const MOCK_HISTORY = {
  accidentCount: 0,
  ownerCount: 1,
  hasCleanTitle: true,
};

const MOCK_SAFETY_RATINGS = {
  overall: 5,
  side: 5,
  frontal: 5,
  rollover: 4,
};

const MOCK_SAFETY_ITEMS = [
  "Blind Spot Monitoring",
  "Lane Departure Warning",
  "Automatic Emergency Braking",
  "Rear Cross-Traffic Alert",
];

const MOCK_OPTIONS = [
  "Leather Seats",
  "Sunroof",
  "Navigation System",
  "Heated Front Seats",
  "Apple CarPlay / Android Auto",
  "Adaptive Cruise Control",
];

const MOCK_FEATURES = {
  drivetrain: "Front-Wheel Drive",
  exteriorColor: "Midnight Black",
  interiorColor: "Black Leather",
  mpg: "32",
  transmission: "8-Speed Automatic",
  horsepower: "203 hp",
  fuelType: "Regular Unleaded",
};

const StarRating = ({ rating }: { rating: number }) => (
  <span className="inline-flex">
    {[1, 2, 3, 4, 5].map((i) => (
      <svg
        key={i}
        className={`w-5 h-5 ${i <= rating ? "text-[#7800B0]" : "text-gray-300"}`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <polygon points="10,1 12.59,6.51 18.51,7.27 14,11.46 15.18,17.27 10,14.14 4.82,17.27 6,11.46 1.49,7.27 7.41,6.51" />
      </svg>
    ))}
  </span>
);

export default function CarDetailsSection({ car }: { car: ListingWithDealer }) {
  const dealerName = car.dealer?.name ?? "Unknown Dealer";
  const dealerPhone = car.dealer?.phone ?? "";
  const dealerFakePhone = (car.dealer?.fakePhone ?? (car.dealer as any)?.fake_phone) ?? "";
  // Use fake/public phone when available, otherwise fallback to dealer phone
  const dealerContactPhone = dealerFakePhone || dealerPhone || "";
  const dealerTelHref = dealerContactPhone ? `tel:${dealerContactPhone.replace(/[^+\d]/g, "")}` : "";
  // Use an existing public SVG as a fallback to avoid Next.js image optimizer 400/404 errors
  // Accept both snake_case (from some endpoints) and camelCase (from listing responses)
  const dealerImage = car.dealer?.profile_picture ?? car.dealer?.profilePicture ?? "/default-avatar-profile-icon-social-media-user-image-gray-blank-silhouette-vector-illustration-305503988.webp";
  const dealerId = car.dealer?.id;

  const dealerAddressFromDealer = (car.dealer?.address ?? (car.dealer as any)?.adress) || '';
  const fallbackLocation = [car.locationCity, car.locationState, car.locationCountry].filter(Boolean).join(', ');
  const dealerLocation = dealerAddressFromDealer || fallbackLocation || 'Dealer location';

  // Contact form state (right column)
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactPostcode, setContactPostcode] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);
  // Modal state for 'Check Availability' popup
  const [showContactModal, setShowContactModal] = useState(false);
  // Ref to the financing section for scroll navigation
  const financeRef = useRef<HTMLDivElement | null>(null);
  const scrollToFinance = () => {
    financeRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Shared submit handler used by both inline form and popup modal
  const handleContactSubmit = async () => {
    setSending(true);
    try {
      await createLead({
        email: contactEmail.trim(),
        phone: contactPhone || undefined,
        name: contactName || undefined,
        postCode: contactPostcode || undefined,
        message: contactMessage || undefined,
        listingId: car.id,
        dealerId: dealerId || "",
      });

      // Send confirmation + notifications via SMTP (non-blocking)
      try {
        await fetch('/api/send-lead-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: contactEmail.trim(),
            name: contactName,
            phone: contactPhone,
            postcode: contactPostcode,
            message: contactMessage,
            listingId: car.id,
            dealerId: dealerId || "",
          }),
        });
      } catch (e) {
        console.warn('Failed to send notification emails', e);
      }

      // Send to HubSpot Contact CRM (non-blocking)
      try {
        const exteriorColor = (car as any).exteriorColor || (car as any).exterior_color;
        const hubspotPayload = {
          properties: {
            email: contactEmail.trim() || undefined,
            phone: contactPhone || undefined,
            firstname: contactName || undefined,
            lastname: "",
            condition: car.condition || undefined,
            exterior_color: exteriorColor || undefined,
            mileage: car.mileage || undefined,
            seller_notes: contactMessage || undefined,
            vehicle_make: car.make || undefined,
            vehicle_model: car.model || undefined,
            vehicle_year: car.year?.toString() || undefined,
            vin: (car as any).vin || undefined,
            zipcode: contactPostcode || undefined,
          },
        };

        await fetch('/api/send-to-hubspot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(hubspotPayload),
        });
      } catch (e) {
        console.warn('Failed to send data to HubSpot', e);
      }

      // Show success message
      setSuccessMessage(true);
      setContactName("");
      setContactEmail("");
      setContactPhone("");
      setContactPostcode("");
      setContactMessage("");

      // Hide success message after 2 seconds
      setTimeout(() => {
        setSuccessMessage(false);
      }, 2000);
    } catch (err: any) {
      console.error(err);
      const msg = err?.message || String(err) || "Failed to send message. Please try again later.";
      alert(msg);
    } finally {
      setSending(false);
    }
  };

  // Modal-local form state (keeps popup inputs separate from inline form)
  const [modalName, setModalName] = useState("");
  const [modalEmail, setModalEmail] = useState("");
  const [modalPhone, setModalPhone] = useState("");
  const [modalPostcode, setModalPostcode] = useState("");
  const [modalMessage, setModalMessage] = useState("");
  const [modalSending, setModalSending] = useState(false);
  const [modalSuccessMessage, setModalSuccessMessage] = useState(false);

  const handleModalSubmit = async () => {
    setModalSending(true);
    try {
      await createLead({
        email: modalEmail.trim(),
        phone: modalPhone || undefined,
        name: modalName || undefined,
        postCode: modalPostcode || undefined,
        message: modalMessage || undefined,
        listingId: car.id,
        dealerId: dealerId || "",
      });

      // Send confirmation + notifications via SMTP (non-blocking)
      try {
        await fetch('/api/send-lead-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: modalEmail.trim(),
            name: modalName,
            phone: modalPhone,
            postcode: modalPostcode,
            message: modalMessage,
            listingId: car.id,
            dealerId: dealerId || "",
          }),
        });
      } catch (e) {
        console.warn('Failed to send notification emails', e);
      }

      // Send to HubSpot Contact CRM (non-blocking)
      try {
        const exteriorColor = (car as any).exteriorColor || (car as any).exterior_color;
        const hubspotPayload = {
          properties: {
            email: modalEmail.trim() || undefined,
            phone: modalPhone || undefined,
            firstname: modalName || undefined,
            lastname: "",
            condition: car.condition || undefined,
            exterior_color: exteriorColor || undefined,
            mileage: car.mileage || undefined,
            seller_notes: modalMessage || undefined,
            vehicle_make: car.make || undefined,
            vehicle_model: car.model || undefined,
            vehicle_year: car.year?.toString() || undefined,
            vin: (car as any).vin || undefined,
            zipcode: modalPostcode || undefined,
          },
        };

        await fetch('/api/send-to-hubspot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(hubspotPayload),
        });
      } catch (e) {
        console.warn('Failed to send data to HubSpot', e);
      }

      // Show success message
      setModalSuccessMessage(true);
      setModalName("");
      setModalEmail("");
      setModalPhone("");
      setModalPostcode("");
      setModalMessage("");

      // Close modal after 2 seconds
      setTimeout(() => {
        setShowContactModal(false);
        setModalSuccessMessage(false);
      }, 2000);
    } catch (err: any) {
      console.error(err);
      const msg = err?.message || String(err) || "Failed to send message. Please try again later.";
      alert(msg);
    } finally {
      setModalSending(false);
    }
  };

  // Pricing logic
  // Try to use a listing-provided average if available, otherwise fall back to a mock
  // const averagePrice = car.price * 1.05; // example: 5% above
  const FALLBACK_AVERAGE = 50000; // mock fixed avg price

  const rawAvg: any = (car as any).averageprice ?? (car as any).averagePrice ?? FALLBACK_AVERAGE;
  const parsedAvg = typeof rawAvg === "string" ? parseFloat(rawAvg.replace(/[^0-9.-]+/g, "")) : Number(rawAvg);
  const averagePrice = Number.isFinite(parsedAvg) && parsedAvg > 0 ? parsedAvg : FALLBACK_AVERAGE;

  // Compute offset as a percent to shift the price marker relative to the center (50%).
  // Positive => move right (price above average), Negative => move left (price below average)
  const diff = Number(car.price) - averagePrice;
  const ratio = averagePrice > 0 ? diff / averagePrice : 0;

  // Limit movement to avoid overflowing the bar. This is a percentage of the bar width.
  const MAX_OFFSET_PERCENT = 40; // +/- 40%
  const priceOffsetPercent = Math.max(-MAX_OFFSET_PERCENT, Math.min(MAX_OFFSET_PERCENT, ratio * MAX_OFFSET_PERCENT));

  // Deal classification thresholds (tweakable)
  const GREAT_THRESHOLD = -0.05; // 5% below or more => Great Deal
  const GOOD_THRESHOLD = 0.02; // up to 2% above (or slight below) => Good deal
  const FAIR_THRESHOLD = 0.15; // above 15% => Fair deal (too high)

  let dealLabel = "";
  let dealClass = "text-gray-800";

  if (ratio <= GREAT_THRESHOLD) {
    dealLabel = "Great Deal";
    dealClass = "text-green-800"; // dark green
  } else if (ratio <= GOOD_THRESHOLD) {
    dealLabel = "Good deal";
    dealClass = "text-green-500"; // light green
  } else if (ratio <= FAIR_THRESHOLD) {
    dealLabel = "Average deal";
    dealClass = "text-amber-500"; // yellow
  } else {
    dealLabel = "Fair deal";
    dealClass = "text-red-600"; // red
  }

  return (
    <>
      <div className="md:mx-10 lg:mx-14 p-6 grid grid-cols-1 xl:grid-cols-5 text-sm text-gray-800 lg:mt-5 justify-between gap-10">
        {/* Left Section */}
        <div className="col-span-5 md:col-span-3 space-y-10">
          {/* Features */}
          {/* <div>
          <h2 className="font-semibold text-2xl mb-6">Features</h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-8 text-black text-[15px] font-semibold">
            <div className="flex items-center gap-2">
              <Image
                src="/AllCars/icons/icon-total-mileage_40eabb5c87e87bc447dfc14f55bbd575bfdb10a978c61a1fb1fad87148f15721 1.png"
                alt="Mileage"
                width={40}
                height={40}
              />
              <span>
                <div>Mileage</div>
                <div>{car.mileage ?? 0} mi</div>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Image
                src="/AllCars/icons/icon-drivetrain_f0804c486a5d4f46774c035ebc48bfe4e09be5d96eaca300ba5dd49c45695531 1.png"
                alt="Drivetrain"
                width={50}
                height={50}
              />
              <span>
                <div>Drivetrain</div>
                <div>{MOCK_FEATURES.drivetrain}</div>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Image
                src="/AllCars/icons/icon-exterior-color_96d64c303267dc97432a987c99f59c5c07c5f4f97d71790738e3c0b72cb534c9 1.png"
                alt="Exterior color"
                width={40}
                height={40}
              />
              <span>
                <div>Exterior color</div>
                <div>{car.exteriorColor || MOCK_FEATURES.exteriorColor}</div>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Image
                src="/AllCars/icons/icon-interior-color_4cf9c7f3fdb85e34a8120d38cc38aa9f5c5ed930d542e09979003b0bb79e2483 1.png"
                alt="Interior color"
                width={40}
                height={40}
              />
              <span>
                <div>Interior color</div>
                <div>{car.interiorColor || MOCK_FEATURES.interiorColor}</div>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Image
                src="/AllCars/icons/icon-mpg_47b900286e3916c35a0240c10739bc579fe182dbe3fd64fabeefe9d3071cbd73 1.png"
                alt="MPG"
                width={40}
                height={40}
              />
              <span>
                <div>MPG</div>
                <div>{MOCK_FEATURES.mpg} MPG</div>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Image
                src="/AllCars/icons/icon-engine_340b2adb88d16921896d3f1abbcea040c44f353cd3121297cbbb460336dcc3bf 1.png"
                alt="Engine"
                width={40}
                height={40}
              />
              <span>
                <div>Engine</div>
                <div>{car.engine || "2.5L 4-Cylinder"}</div>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Image
                src="/AllCars/icons/icon-fuel-type_670bab1e0b56aac2d6635a5cb353099061396d70dca9c904ed4d5cf16c704c58 1.png"
                alt="Fuel Type"
                width={40}
                height={40}
              />
              <span>
                <div>Fuel type</div>
                <div>{MOCK_FEATURES.fuelType}</div>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Image
                src="/AllCars/icons/icon-transmission_6d95c32965c640395c6e92981701da6de13a781ab863ce0c190e8a84fb2e5754 1.png"
                alt="Transmission"
                width={40}
                height={40}
              />
              <span>
                <div>Transmission</div>
                <div>{MOCK_FEATURES.transmission}</div>
              </span>
            </div>
          </div>
        </div> */}

          {/* Overview */}

          <div>
            <h2 className="font-semibold text-2xl mb-6">Description</h2>
            <div className=" gap-4 text-black text-[15px] font-normal">
              <span>{car.description}</span>

            </div>
          </div>
          <div>
            <h2 className="font-semibold text-2xl mb-6">Location</h2>
            <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 text-black text-[15px] font-semibold">
              <span><span className="text-[#7800B0]">City:</span> {car.locationCity || "N/A"}</span>
              <span><span className="text-[#7800B0]">State:</span> {car.locationState || "N/A"}</span>
              <span><span className="text-[#7800B0]">Country:</span> {car.locationCountry || "N/A"}</span>
            </div>
          </div>
          <div className="mt-6 bg-[#EFE3F5] rounded-2xl p-2 px-5 shadow-md max-lg:mt-10 lg:py-6">
            <div className="font-bold text-center text-[25px] mb-3 text-black">
              Request Information
            </div>
            <button onClick={() => setShowContactModal(true)} className="w-full bg-[#7800B0] hover:bg-transparent hover:text-[#7800B0] border-2 border-[#7800B0] transition text-white py-2 rounded-full font-semibold text-[16px] mb-3">
              Check Availability
            </button>
            <button onClick={scrollToFinance} className="w-full border-2 border-[#7800B0] text-[#7800B0] hover:bg-[#7800B0] hover:text-white transition py-2 rounded-full font-semibold text-[16px] mb-3">
              See finance options
            </button>
            <div className="flex flex-row items-center justify-center gap-12 mt-2 text-[15px] text-black text-center">
              {dealerContactPhone ? (
                <a
                  href={dealerTelHref}
                  className="inline-flex items-center gap-2 text-[#7800B0] font-medium hover:opacity-90"
                  aria-label={`Call dealer at ${dealerContactPhone}`}
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#7800B0] text-white shrink-0">
                    <MdOutlineCall size={22} aria-hidden="true" />
                  </span>
                </a>
              ) : (
                <span className="flex items-center gap-2 text-gray-500">
                  <MdOutlineCall className="text-black w-6 h-6" />
                  No public phone
                </span>
              )}

            </div>
          </div>

          {/* Fuel Economy */}
          {/* <div>
          <h2 className="font-semibold text-2xl mb-6">Fuel Economy</h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 text-black text-[15px] font-semibold">
            <span><span className="text-[#7800B0]">Fuel tank size:</span> {MOCK_FUEL_ECONOMY.tankSize} gal</span>
            <span><span className="text-[#7800B0]">Highway gas mileage:</span> {MOCK_FUEL_ECONOMY.highway} MPG</span>
            <span><span className="text-[#7800B0]">Combined gas mileage:</span> {MOCK_FUEL_ECONOMY.combined} MPG</span>
            <span><span className="text-[#7800B0]">Fuel type:</span> {MOCK_FEATURES.fuelType}</span>
            <span><span className="text-[#7800B0]">City gas mileage:</span> {MOCK_FUEL_ECONOMY.city} MPG</span>
          </div>
        </div> */}

          {/* Performance */}
          {/* <div>
          <h2 className="font-semibold text-2xl mb-6">Performance</h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 text-black text-[15px] font-semibold">
            <span><span className="text-[#7800B0]">Transmission:</span> {MOCK_FEATURES.transmission}</span>
            <span><span className="text-[#7800B0]">Engine:</span> {car.engine || "2.5L 4-Cylinder"}</span>
            <span><span className="text-[#7800B0]">Drivetrain:</span> {MOCK_FEATURES.drivetrain}</span>
            <span><span className="text-[#7800B0]">Horsepower:</span> {MOCK_FEATURES.horsepower}</span>
          </div>
        </div> */}

          {/* Safety */}
          {/* <div>
          <h2 className="font-semibold text-2xl mb-6">Safety</h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 text-[#7800B0] text-[20px] font-semibold">
            <span className="items-center flex">
              <span className="text-black text-[15px]">NHTSA overall safety rating:</span>
              <StarRating rating={MOCK_SAFETY_RATINGS.overall} />
            </span>
            <span className="items-center flex">
              <span className="text-black text-[15px]">NHTSA side crash rating:</span>
              <StarRating rating={MOCK_SAFETY_RATINGS.side} />
            </span>
            <span className="items-center flex">
              <span className="text-black text-[15px]">NHTSA frontal crash rating:</span>
              <StarRating rating={MOCK_SAFETY_RATINGS.frontal} />
            </span>
            <span className="items-center flex">
              <span className="text-black text-[15px]">NHTSA rollover rating:</span>
              <StarRating rating={MOCK_SAFETY_RATINGS.rollover} />
            </span>
            {MOCK_SAFETY_ITEMS.map((item, idx) => (
              <span key={idx} className="text-black text-[15px]">{item}</span>
            ))}
          </div>
        </div> */}

          {/* Measurements */}
          {/* <div>
          <h2 className="font-semibold text-2xl mb-6">Measurements</h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 text-black text-[15px] font-semibold">
            <span><span className="text-[#7800B0]">Doors:</span> {MOCK_MEASUREMENTS.doors}</span>
            <span><span className="text-[#7800B0]">Back legroom:</span> {MOCK_MEASUREMENTS.backLegroom} in</span>
            <span><span className="text-[#7800B0]">Front legroom:</span> {MOCK_MEASUREMENTS.frontLegroom} in</span>
            <span><span className="text-[#7800B0]">Cargo volume:</span> {MOCK_MEASUREMENTS.cargoVolume} cu ft</span>
          </div>
        </div> */}

          {/* Options */}
          {/* <div>
          <h2 className="font-semibold text-2xl mb-6">Options</h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 text-[#7800B0] text-[20px] font-semibold">
            {MOCK_OPTIONS.map((item, idx) => (
              <span key={idx} className="text-black text-[15px]">{item}</span>
            ))}
          </div>
        </div> */}

          {/* How It Works */}
          <div className="mt-12 space-y-8">
            <h2 className="font-semibold text-2xl">Ready To Buy? Here’s How It Works.</h2>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <FaTag size={32} className="text-[#7800B0] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-sm sm:text-[15px]">
                  <p className="font-semibold">
                    1. Start now (estimate payment){" "}
                    <a
                      href="#finance-estimate"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToFinance();
                      }}
                      className="text-[#7800B0] underline"
                    >
                      Start now
                    </a>
                  </p>
                   <p className="text-black">Get the estimated deal with estimated apr</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <FaCar size={32} className="text-[#7800B0] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-sm sm:text-[15px]">
                  <p className="font-semibold">2. Send estimate to dealer</p>
                  <p className="text-black">Let the dealer know you're interested in this vehicle so we can begin communication.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <FaCalendar size={32} className="text-[#7800B0] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-sm sm:text-[15px]">
                  <p className="font-semibold">3. Connect to dealer represenative and set up appointment.</p>
                  <p className="text-black">Have the dealer set up an appointment with you.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <FaCheckCircle size={32} className="text-[#7800B0] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-sm sm:text-[15px]">
                  <p className="font-semibold">4. Finalize deal and pick up your new car!</p>
                  <p className="text-black">Complete the purchase with the dealer and schedule a convenient time to pick up your new vehicle.</p>
                </div>
              </div>
            </div>
          </div>

          {/* History */}
          {/* <div className="mt-12">
          <h2 className="font-semibold text-2xl mb-6">History</h2>
          <div className="space-y-4 max-w-[400px]">
            <div className="flex items-center gap-3 p-2 px-5 bg-[#EFE3F5] rounded-3xl">
              <Image src="/AllCars/icons/Group (1).png" alt="Check Icon" width={34} height={34} className="w-8 h-8" />
              <div className="text-[15px]">
                <div className="text-black font-semibold">
                  {MOCK_HISTORY.hasCleanTitle ? "Clean title" : "Title issue reported"}
                </div>
                <div className="text-sm text-gray-600">
                  {MOCK_HISTORY.hasCleanTitle ? "No issues reported." : "Title issues reported."}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-2 px-5 bg-[#EFE3F5] rounded-3xl">
              <Image src="/AllCars/icons/Group (1).png" alt="Check Icon" width={34} height={34} className="w-8 h-8" />
              <div className="text-[15px]">
                <div className="text-black font-semibold">
                  {MOCK_HISTORY.accidentCount} accident{MOCK_HISTORY.accidentCount !== 1 ? "s" : ""} reported
                </div>
                <div className="text-sm text-gray-600">
                  {MOCK_HISTORY.accidentCount === 0 ? "No accidents or damage reported." : `${MOCK_HISTORY.accidentCount} incident(s) on record.`}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-2 px-5 bg-[#EFE3F5] rounded-3xl">
              <Image src="/AllCars/icons/ic_twotone-sync-problem.png" alt="Owner Icon" width={34} height={34} className="w-8 h-8" />
              <div className="text-[15px]">
                <div className="text-black font-semibold">
                  {MOCK_HISTORY.ownerCount} previous owner{MOCK_HISTORY.ownerCount !== 1 ? "s" : ""}
                </div>
                <div className="text-sm text-gray-600">
                  Vehicle has {MOCK_HISTORY.ownerCount} previous owner{MOCK_HISTORY.ownerCount !== 1 ? "s" : ""}.
                </div>
              </div>
            </div>
          </div>
          <p className="mt-4 text-sm text-black">
            <div className="flex items-center">
              <div className="font-semibold">Save 20% on the full AutoCheck vehicle history report. </div>
              <VscLinkExternal className="text-[#7800B0]" />
            </div>
            <div className="flex items-center">
              <div className="font-semibold">Check for open recalls</div>
              <VscLinkExternal className="text-[#7800B0]" />
            </div>
          </p>
        </div> */}

          {/* Location Section */}
          {/* <div>
          <h2 className="font-semibold text-2xl mb-6">Location</h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 text-black text-[15px] font-semibold">
            <span><span className="text-[#7800B0]">City:</span> {car.locationCity || "N/A"}</span>
            <span><span className="text-[#7800B0]">State:</span> {car.locationState || "N/A"}</span>
            <span><span className="text-[#7800B0]">Country:</span> {car.locationCountry || "N/A"}</span>
          </div>
        </div> */}



          {/* Pricing Bar */}
          {/* <div className="relative w-full h-44">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 bg-black h-1.5 w-11/12 rounded-full"></div>
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 flex flex-col items-center">
              <div className="h-3 w-3 bg-black rounded-full"></div>
              <div className="bg-black w-[2px] h-4 my-0.5"></div>
              <div className="font-bold">${averagePrice.toLocaleString()}</div>
              <div className="text-sm text-gray-600 mt-1">Avg. market price (IMV)</div>
            </div>
            <div
              className="absolute bottom-1/2 left-1/2 -translate-x-1/2 flex flex-col items-center"
              style={{ left: `calc(50% + ${priceOffsetPercent}% )` }}
            >
              <div className="text-[#7800B0] font-bold text-2xl">${car.price.toLocaleString()}</div>
              <div className={`flex items-center font-semibold text-sm mt-1 ${dealClass}`}>
                <svg className={`${dealClass.split(" ")[0] ? dealClass : "text-current"} w-4 h-4 mr-1`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                <span>{dealLabel}</span>
              </div>
              <div className="bg-black w-[2px] h-4 my-0.5"></div>
              <div className="h-3 w-3 bg-black rounded-full"></div>
            </div>
          </div> */}

          {/* Estimated Financing */}

          <div ref={financeRef} id="finance-estimate">
            <EstimatedFinancing car={car} />
          </div>
          <ServicesSection />
          {/* Dealer Section */}
          <div className="mt-16 text-sm text-black">
            <h2 className="font-semibold text-2xl mb-6">Dealer</h2>

            <div className="flex items-start gap-5">

              {/* Dealer Logo */}
              <Image
                src={dealerImage}
                alt="Dealer Logo"
                width={140}
                height={140}
                className="object-contain"
              />

              {/* Dealer Info */}
              <div className="border-l border-gray-300 pl-6 flex-1">

                {/* Name */}
                <h3 className="font-semibold text-lg mb-3">
                  {dealerName}
                </h3>

                {/* Phone */}
                <p className="text-[15px] flex items-center gap-2 mb-2">
                  <IoMdCall size={20} className="text-[#7800B0]" />
                  {dealerFakePhone ? (
                    <a
                      href={`tel:${dealerFakePhone}`}
                      className="text-[#7800B0] font-medium hover:underline"
                    >
                      {dealerFakePhone}
                    </a>
                  ) : (
                    <span className="text-gray-500">No public phone</span>
                  )}
                </p>

                {/* Location */}
                <p className="text-[15px] flex items-center gap-2 mb-4">
                  <FaLocationDot size={18} className="text-[#7800B0]" />
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(dealerLocation)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#7800B0] font-medium hover:underline"
                  >
                    {dealerLocation}
                  </a>
                </p>

                {/* Profile Link */}
                {dealerId && (
                  <Link
                    href={`/dealer-profile/${dealerId}`}
                    className="inline-flex items-center gap-1 text-white bg-[#7800B0] p-2 rounded-lg hover:text-[#7800B0] hover:bg-white border border-[#7800B0] transition duration-300 text-sm font-medium"
                  >
                    View Profile
                    <VscLinkExternal />
                  </Link>
                )}

              </div>
            </div>
          </div>
        </div>

        {/* Right Section - Contact Form */}
        <div className="col-span-5 md:col-span-2 flex justify-center max-md:mt-10 self-start max-xl:mt-10">
          <div className="w-full max-w-md bg-white shadow-xl border border-gray-100 rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-4">Contact Dealer</h3>
            <p className="text-sm text-gray-600 mb-4">Ask a question or request more details about this vehicle.</p>

            <form onSubmit={async (e) => { e.preventDefault(); await handleContactSubmit(); }}>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  required
                  className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7800B0]"
                />
              </div>

              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  required
                  className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7800B0]"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  // phone optional to match other lead forms
                  className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7800B0]"
                />
              </div>

              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Postcode</label>
                <input
                  type="text"
                  value={contactPostcode}
                  onChange={(e) => setContactPostcode(e.target.value)}
                  className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7800B0]"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                <textarea
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  rows={4}
                  className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7800B0]"
                  placeholder="Write a short message for the dealer (optional)"
                />
              </div>

              {successMessage && (
                <p className="text-green-600 font-medium text-center">
                  Your request has been submitted. We will contact you soon.
                </p>
              )}

              <button
                type="submit"
                disabled={sending}
                className={`w-full bg-[#7800B0] text-white py-4 rounded-full font-semibold ${sending ? 'opacity-70 cursor-not-allowed' : 'hover:opacity-95'}`}
              >
                {sending ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
        </div>
      </div>
      {/* Contact modal shown when user clicks 'Check Availability' */}
      {showContactModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" onClick={() => setShowContactModal(false)}>
          <div className="bg-white rounded-xl w-full max-w-md p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800">Contact Dealer</h3>
              <button onClick={() => setShowContactModal(false)} className="text-gray-500 hover:text-gray-700 text-xl">&times;</button>
            </div>

            <form onSubmit={async (e) => { e.preventDefault(); await handleModalSubmit(); }} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1 text-gray-700">Name *</label>
                <input type="text" name="name" value={modalName} onChange={(e) => setModalName(e.target.value)} required className="w-full bg-white border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7800B0] focus:border-transparent text-gray-800" />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1 text-gray-700">Email *</label>
                <input type="email" name="email" value={modalEmail} onChange={(e) => setModalEmail(e.target.value)} required className="w-full bg-white border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7800B0] focus:border-transparent text-gray-800" />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1 text-gray-700">Phone (optional)</label>
                <input type="tel" name="phone" value={modalPhone} onChange={(e) => setModalPhone(e.target.value)} className="w-full bg-white border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7800B0] focus:border-transparent text-gray-800" />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1 text-gray-700">Postcode</label>
                <input type="text" name="postcode" value={modalPostcode} onChange={(e) => setModalPostcode(e.target.value)} className="w-full bg-white border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7800B0] focus:border-transparent text-gray-800" />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1 text-gray-700">Message (optional)</label>
                <textarea name="message" value={modalMessage} onChange={(e) => setModalMessage(e.target.value)} rows={3} className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7800B0] focus:border-transparent text-gray-800" />
              </div>

              {modalSuccessMessage && (
                <p className="text-green-600 font-medium text-center">
                  Your request has been submitted. We will contact you soon.
                </p>
              )}

              <div className="flex gap-2">
                <button type="submit" disabled={modalSending} aria-busy={modalSending} className={`w-full bg-[#7800B0] text-white text-sm font-semibold px-4 py-2.5 rounded-full ${modalSending ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#5e0093]'}`}>
                  {modalSending ? 'Sending...' : 'Send Message'}
                </button>
                <button type="button" onClick={() => setShowContactModal(false)} className="w-full border border-gray-800 rounded-full px-4 py-2.5 text-sm text-black">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
