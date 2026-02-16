// Interface for each trim's details
export interface TrimDetail {
  title: string;
  description: string;
}

export interface CarListing {
  id: number;
  title: string;
  year: number;
  make: string;
  model: string;
  price: string;
  mileage: string;
  images: string[];
  deal: string;
  pros: string[];
  cons: string[];
  expertreviews: { [key: string]: string };
    trims: { name: string; msrp: string; details: TrimDetail[] }[];  // New property for trims
}

export const carListings: CarListing[] = [
  {
     id: 1,
     title: "2025 Volkswagen Jetta Reviews, Pricing & Specs",
    year: 2025,
    make: "Volkswagen",
    model: "Jetta",
    price: "22,495",
    mileage: "99,203",
    images: [
      "/CarDetailArchive/Rectangle 15 (1).png",
    ],
    deal: "Great Deal",
    pros: [
      "Fuel-efficient",
      "Fun to drive",
      "Spacious"
    ],
    cons: [
      "Frustrating controls",
      "No hybrid option",
      "All-wheel drive is not available"
    ],
    expertreviews: {
      "Look & feel": "7",
      "Performance": "8",
      "Form & function": "9",
      "Technology": "5",
      "Safety": "7",
      "Cost-effectiveness": "10"
    },
    trims: [
      {
        name: "2025 Volkswagen Jetta S FWD",
        msrp: "$22,495",
        details: [
          { title: "Air Conditioning", description: "Automatic climate control front air conditioning. Dual front air conditioning zones." },
  { title: "Airbags", description: "Dual front airbags, Passenger airbag deactivation: occupant sensing deactivation, Front side airbags, Front curtain airbags." },
  { title: "Audio System", description: "Antenna Type: mast, Auxiliary audio input: iPod/iPhone integration, Touch screen display radio, Total Number of Speakers: 4." },
  { title: "Brakes", description: "ABS: 4-wheel, Braking assist: hill start assist, Electronic parking brake: auto off, Front brake diameter: 11.3." },
  { title: "Comfort Features", description: "Armrests: rear center with cupholders, Dash trim: cloth, Door trim: cloth, Floor Material: carpet." },
  { title: "Convenience Features", description: "Adaptive speed and cruise control: semi-automatic; Assist handle: rear; Automatic lane-keeping and centering. Center console front with armrests and storage. Cruise control adaptive. Cupholders: front. Dimming rearview mirror: auto-dimming. Multi-function remote trunk release. One-touch windows: 4. Power outlets: 12V. Power windows: speed-proportional. Power windows: lockout; trunk open." },
  { title: "Driver Seat", description: "Manual adjustments: 6." },
  { title: "Drivetrain", description: "Axle ratio: 3.24. Locking differential: front." },
  { title: "Engine", description: "Alternator: 140-amps; Battery: maintenance-free." },
  { title: "Exterior Features", description: "Door handle color: body-color. Exhaust: hidden exhaust. Front bumper color: body-color. Grille color: black. Mirror color: black. Rear bumper color: body-color. Window trim: black." },
  { title: "Headrests", description: "Front headrests: adjustable; Number of rear headrests: 2." },
  { title: "In Car Entertainment", description: "Connected in-car apps: Amazon Alexa, infotainment MB3; infotainment screen size: 8 in." },
  { title: "Instrumentation", description: "Fuel economy display: range. Instrument cluster screen size: 8 in. Warning and reminders: low fuel level." },
  { title: "Lights", description: "Daytime running lights LED; Exterior entry lights: security approach lamps. Headlights: LED; Tail and brake lights: LED." },
  { title: "Mirrors", description: "Exterior mirrors: power." },
  { title: "Passenger Seat", description: "Manual Adjustments: 4." },
  { title: "Rear Seats", description: "Type: 60-40 split bench." },
  { title: "Safety", description: "Automatic emergency braking front: Cameras system; rearview. Child seat anchors LATCH system. Cross Traffic Alert rear: cross-traffic zones. Front-impact sensor: fail-cut-off. Pre-Collision Warning System: visual warning. Pre-collision warning system: pedestrian detection. Rearview mirror in dash." },
  { title: "Seatbelts", description: "Emergency locking retractors: Front; Seatbelts: 3-point. Seatbelt force limiters: front. Seatbelt pretensioners: front. Seatbelt warning sensor: driver and passenger." },
  { title: "Seats", description: "Driver seat manual adjustments: height. Front seat type: sport bucket. Passenger seat manual adjustments: reclining. Rear headrests: adjustable. Rear seat folding: one-touch fold flat." },
  { title: "Spare Tire", description: "Mount Location: inside. Size: temporary." },
  { title: "Steering", description: "Steering ratio: 13.34. Turns-lock-to-lock: 2." },
  { title: "Suspension", description: "Front Arm Type: lower control arms. Front Shock Type: gas shock absorbers. Front Spring Type: coil springs. Front Suspension Classification: independent. Front Suspension Type: MacPherson struts. Rear Shock Type: gas shock absorbers. Rear Spring Type: coil springs. Rear Suspension Classification: semi-independent. Rear Suspension Type: torsion bar; Stabilizer bar: front." },
  { title: "Telematics", description: "Driver assistance voice-operated assistance. Electronic messaging assistance with read function. Phone: voice activated. Wireless data link: Bluetooth. Smart device app compatibility: Car-Net; Smart device app function: with operation." },
  { title: "Tires and Rims", description: "Type: all season. Wheels: aluminum with painted accents." },
  { title: "Windows", description: "Front wipers: variable intermittent. Power windows: with safety reverse." },
        ]
      },
      {
        name: "2025 Volkswagen Jetta Sport FWD",
        msrp: "$23,775",
        details: [
          { title: "Air Conditioning", description: "Automatic climate control front air conditioning. Dual front air conditioning zones." },
          { title: "Airbags", description: "Dual front airbags, Passenger airbag deactivation: occupant sensing deactivation, Front side airbags, Front curtain airbags." },
          { title: "Audio System", description: "Antenna Type: mast, Auxiliary audio input: iPod/iPhone integration, Touch screen display radio, Total Number of Speakers: 4." },
          { title: "Brakes", description: "ABS: 4-wheel, Braking assist: hill start assist, Electronic parking brake: auto off, Front brake diameter: 11.3." },
          { title: "Comfort Features", description: "Armrests: rear center with cupholders, Dash trim: cloth, Door trim: cloth, Floor Material: carpet." }
        ]
      }
      ,
      {
        name: "2025 Volkswagen Jetta SE FWD",
        msrp: "$23,775",
        details: [
          { title: "Air Conditioning", description: "Automatic climate control front air conditioning. Dual front air conditioning zones." },
          { title: "Airbags", description: "Dual front airbags, Passenger airbag deactivation: occupant sensing deactivation, Front side airbags, Front curtain airbags." },
          { title: "Audio System", description: "Antenna Type: mast, Auxiliary audio input: iPod/iPhone integration, Touch screen display radio, Total Number of Speakers: 4." },
          { title: "Brakes", description: "ABS: 4-wheel, Braking assist: hill start assist, Electronic parking brake: auto off, Front brake diameter: 11.3." },
          { title: "Comfort Features", description: "Armrests: rear center with cupholders, Dash trim: cloth, Door trim: cloth, Floor Material: carpet." }
        ]
      },
      {
        name: "2025 Volkswagen Jetta SEL FWD",
        msrp: "$23,775",
        details: [
          { title: "Air Conditioning", description: "Automatic climate control front air conditioning. Dual front air conditioning zones." },
          { title: "Airbags", description: "Dual front airbags, Passenger airbag deactivation: occupant sensing deactivation, Front side airbags, Front curtain airbags." },
          { title: "Audio System", description: "Antenna Type: mast, Auxiliary audio input: iPod/iPhone integration, Touch screen display radio, Total Number of Speakers: 4." },
          { title: "Brakes", description: "ABS: 4-wheel, Braking assist: hill start assist, Electronic parking brake: auto off, Front brake diameter: 11.3." },
          { title: "Comfort Features", description: "Armrests: rear center with cupholders, Dash trim: cloth, Door trim: cloth, Floor Material: carpet." }
        ]
      },
      {
        name: "2025 Volkswagen Jetta 1.5T Comfortline FWD",
        msrp: "$23,775",
        details: [
          { title: "Air Conditioning", description: "Automatic climate control front air conditioning. Dual front air conditioning zones." },
          { title: "Airbags", description: "Dual front airbags, Passenger airbag deactivation: occupant sensing deactivation, Front side airbags, Front curtain airbags." },
          { title: "Audio System", description: "Antenna Type: mast, Auxiliary audio input: iPod/iPhone integration, Touch screen display radio, Total Number of Speakers: 4." },
          { title: "Brakes", description: "ABS: 4-wheel, Braking assist: hill start assist, Electronic parking brake: auto off, Front brake diameter: 11.3." },
          { title: "Comfort Features", description: "Armrests: rear center with cupholders, Dash trim: cloth, Door trim: cloth, Floor Material: carpet." }
        ]
      }
      // More trims can be added here
    ]
  },
  {
     id: 2,
     title: "2016 Ford Explorer Limited",
    year: 2025,
    make: "Ford",
    model: "Honda",
    price: "24,495",
    mileage: "99,203",
    images: [
      "/CarDetailArchive/Rectangle 15 (2).png",
    ],
    deal: "Good Deal",
    pros: [
      "Fuel-efficient",
      "Fun to drive",
      "Spacious"
    ],
    cons: [
      "Frustrating control",
      "No hybrid option",
      "All-wheel drive is nott available"
    ],
    expertreviews: {
      "Look & feel": "6",
      "Performance": "10",
      "Form & function": "9",
      "Technology": "5",
      "Safety": "7",
      "Cost-effectiveness": "10"
    },
    trims: [
      {
        name: "2025 Volkswagen Jetta S FWD",
        msrp: "$22,495",
        details: [
          { title: "Air Conditioning", description: "Automatic climate control front air conditioning. Dual front air conditioning zones." },
          { title: "Airbags", description: "Dual front airbags, Passenger airbag deactivation: occupant sensing deactivation, Front side airbags, Front curtain airbags." },
          { title: "Audio System", description: "Antenna Type: mast, Auxiliary audio input: iPod/iPhone integration, Touch screen display radio, Total Number of Speakers: 4." },
          { title: "Brakes", description: "ABS: 4-wheel, Braking assist: hill start assist, Electronic parking brake: auto off, Front brake diameter: 11.3." },
          { title: "Comfort Features", description: "Armrests: rear center with cupholders, Dash trim: cloth, Door trim: cloth, Floor Material: carpet." }
        ]
      },
      {
        name: "2025 Volkswagen Jetta Sport FWD",
        msrp: "$23,775",
        details: [
          { title: "Air Conditioning", description: "Automatic climate control front air conditioning. Dual front air conditioning zones." },
          { title: "Airbags", description: "Dual front airbags, Passenger airbag deactivation: occupant sensing deactivation, Front side airbags, Front curtain airbags." },
          { title: "Audio System", description: "Antenna Type: mast, Auxiliary audio input: iPod/iPhone integration, Touch screen display radio, Total Number of Speakers: 4." },
          { title: "Brakes", description: "ABS: 4-wheel, Braking assist: hill start assist, Electronic parking brake: auto off, Front brake diameter: 11.3." },
          { title: "Comfort Features", description: "Armrests: rear center with cupholders, Dash trim: cloth, Door trim: cloth, Floor Material: carpet." }
        ]
      }
      // More trims can be added here
    ]
  },
];