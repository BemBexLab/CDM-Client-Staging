import ComapreCarCar from "@/app/CompareCar/components/CompareCarsHero";
import ShoppingForUsedCar from "@/app/UsedCar/components/ShoppingForUsedCar";
import { cards } from "../Data/BodyTypeData";
import MostSearched from "@/app/CompareCar/components/MostSearched";
import CarModels from "@/app/CompareCar/components/CarModels";

const carMakes = [
  ["Toyota Camry vs Tesla Model 3", "Hyundai Kona Electric vs Kia Niro EV", "Hyundai Kona Electric vs Audi e-tron"],
  ["Honda Accord vs Tesla Model 3", "BMW i4 vs BMW i5", "Nissan Altima vs Tesla Model 3"],
  ["Hyundai Kona Electric vs Hyundai loniq 5", "Honda Civic vs Tesla Model 3", "Audi Q4 e-tron vs BMW i4"],
  ["Nissan LEAF vs Kia Niro EV", "Hyundai loniq Electric vs Hyundai Kona Electric", "Kia Niro EVvs Kia EV6"],
];

const carMakes2 = [
  ["Volkswagen ID.4 vs Subaru Solterra", "Audi e-tron vs Audi Q5 Hybrid Plug-in", "Cadillac Escalade vs GMC Hummer EV SUV"],
  ["Volkswagen I D.4 vs Volvo XC40 Recharge", "Ford Mustang Mach-E vs Cadillac LYRIQ", "Mazda CX-5 vs Kia Niro EV"],
  ["Audi Q4 e-tron vs Mercedes-Benz EQB", "Kia Niro vs Kia Niro EV", "Volkswagen ID.4 vs Audi Q4 e-tron"],
  ["Kia Niro EVvs Volkswagen ID.4", "Ford Mustang Mach-E vs Polestar 2", "Ford Mustang Mach-E vs Subaru Solterra"],
];

const carMakes3 = [
  ["Toyota Tacoma vs Ford F-150 Lightning", "Ford Ranger vs Ford F-150 Lightning", "Honda Ridgeline vs Ford F-150 Lightning"],
];

const carMakes4 = [
  ["Vol kswagen Jetta vs Toyota Camry", "Toyota Corolla vs Honda Accord", "Honda Accord vs BMW 3 Series"],
  ["Subaru Impreza vs Honda Civic Hatchback", "Acura Integra vs Honda Accord", "Nissan Altima vs Nissan Sentra"],
  ["Toyota Corolla vs Chevrolet Cruze", "Mazda MAZDA3 vs Nissan Sentra", "Mazda MAZDA3 vs Nissan Altima"],
  ["Audi A4 vs Volkswagen Jetta", "Honda Civic vs BMW 3 Series", "Acura Integra vs Toyota Camry"],
];

const carMakes5 = [
  ["Toyota Camry vs Toyota Crown", "Lexus ES vs Lexus GS", "Honda Accord vs Lexus ES"],
  ["Nissan Maxima vs Toyota Camry", "Toyota Camry vs Chevrolet Malibu", "BMW 5 Series vs Lexus ES"],
  ["Mercedes-Benz E-Class vs Lexus ES", "Chrysler 300 vs Dodge Charger", "Honda Accord vs Toyota Crown"],
  ["Chrysler 300 vs Honda Accord", "Honda Accord vs Dodge Charger", "Toyota Crown vs Toyota Camry Hybrid"],
];

const carMakes6 = [
  ["Cadillac CT6 vs Cadillac CT5", "BMW 7 Series vs BMW 5 Series", "Chevrolet Impala vs Chevrolet Malibu"],
  ["Toyota Avalon vs Lexus LS", "Cadillac XTS vs Cadillac CT6", "Ford Taurus vs Ford Fusion"],
  ["Toyota Avalon vs Honda Accord", "Toyota Avalon vs Lexus ES", "Toyota Avalon vs Toyota Crown"],
  ["Toyota Avalon vs Toyota Camry", "Chevrolet Impala vs Ford Fusion", "Mercedes-Benz S-Class vs Mercedes-Benz CLS"],
];

const carMakes7 = [
  ["Toyota Camry vs Lexus ES", "Cadillac CTSvs Cadillac CT5", "Lexus ES vs Lexus LS"],
  ["BMW 4 Series vs BMW 2 Series", "Cadillac CTS vs Cadillac XTS", "BMW 5 Series vs BMW 4 Series"],
  ["Acura Integra vs Acura TLX", "Audi A6 vs Audi A5 Sportback", "Mercedes-Benz E-Class vs Mercedes-Benz S-Class"],
  ["Lexus ES vs Lexus IS", "Cadillac CTS-V vs Cadillac CT5-V Blackwing", "Acura TLX vs Genesis G70"],
]; 

const carMakes8 = [
  ["BMW vs BMW M2", "Chevrolet Corvette vs Ford Mustang", "Lexus RC F vs Lexus LC"],
  ["Ford Mustang vs Mazda MX-5 Miata", "Audi A5vs Audi S5", "Ford Mustang vs Dodge Challenger"],
  ["Toyota Supra vs Lexus RC F", "Ford Mustang vs Toyota GR86", "Porsche 911 vs Lexus LC"],
  ["Porsche 911 vs Lexus LC", "Chevrolet Corvette vs Dodge Challenger", "Chevrolet Corvette vs Porsche 911"],
];  

const carMakes9 = [
  ["Toyota RAV4 vs Lexus NX", "Chevrolet Trailblazer vs Chevrolet Trax", "Mazda CX-5 vs Mazda 0<-50"],
  ["Volkswagen Tiguan vs Volkswagen Atlas Cross Sport", "Ford Escape vs Chevrolet Trailblazer", "Honda CR-V vs Honda HR-V"],
  ["Nissan Rogue vs Subaru Crosstrek", "Ford Escape vs Jeep Compass", "Toyota RAV4 vs Chevrolet Trax"],
  ["Toyota RAV4 vs Subaru Crosstrek", "Jeep Compass vs Dodge Hornet", "Toyota RAV4 vs Chevrolet Trailblazer"],
];

const carMakes10 = [
  ["Toyota 4Runner vs Honda Passport", "Toyota 4Runner vs Toyota Grand Highlander", "Honda Pilot vs Jeep Grand Cherokee L"],
  ["Lexus GX vs Lexus LX", "Volkswagen Atlas vs Subaru Ascent", "Toyota 4Runner vs Subaru Ascent"],
  ["Nissan Pathfinder vs Honda Pilot", "Honda Pilot vs Dodge Durango", "Ford Expedition vs Lexus GX"],
  ["Lexus GX vs INFINITI", "Toyota 4Runner vs Chevrolet Tahoe", "Nissan Armada vs Lexus GX"],
];

const carMakes11 = [
  ["Toyota Sequoia vs Lexus GX", "Kia Telluride vs Genesis GV80", "Ford Excursion vs Ford Expedition"],
  ["Chevrolet Tahoe vs Lexus GX", "GMC Yukon vs Lexus GX", "Toyota 4Runner vs Toyota Sequoia"],
  ["Toyota Grand Highlander vs Lexus TX", "Toyota Land Cruiser vs Lexus GX", "Toyota Land Cruiser vs Toyota Sequoia"],
  ["Toyota Sequoia vs Toyota Grand Highlander", "Chevrolet Tahoe vs INFINITI QX80", "Ford Expedition vs Honda Pilot"],
];

const carMakes12 = [
  ["Volkswagen Atlas vs Jeep Grand Cherokee L", "GMC Acadia vs Jeep Grand Cherokee L", "Chevrolet Traverse vs Volkswagen Atlas"],
  ["INFINITI QX50vs INFINITI QX30", "Honda CR-Vvs Acura RDX", "Audi Q7 vs Volkswagen Atlas"],
  ["Chevrolet Trax vs Nissan Kicks", "Mazda CX-5 vs Chevrolet Trax", "Honda CR-Vvs Honda CR-V Hybrid"],
  ["Ford Escape vs Chevrolet Trax", "Jeep Compass vs Nissan Rogue", "Ford Expedition vs Honda Pilot"],
];

const carMakes13 = [
  ["Lexus RX Hybrid vs Toyota RAV4 Hybrid", "Honda CR-V vs Lexus NX", "Mercedes-Benz GLE vs Mercedes-Benz GLS"],
  ["Toyota 4Runner vs Lexus GX", "Volkswagen Tiguan vs Audi Q5", "Lexus GX vs Lexus NX"],
  ["Lexus GX vs Mercedes-Benz GLE", "Lexus RX Hybrid vs Audi Q5 Hybrid Plug-in", "BMW X5 BMWX4"],
  ["Audi Q3 vs Lexus NX", "BMW BMWX4", "Honda CR-Vvs Mercedes-Benz GLC"],
];

const carMakes14 = [
  ["Toyota Tacoma vs Hyundai Santa Cruz", "Honda Ridgeline vs Hyundai Santa Cruz", "Toyota Tacoma vs Rivian RIT"],
  ["Honda Ridgeline vs Ford Maverick", "Ford F-150 vs Ford Maverick", "Toyota Tacoma vs Honda Ridgeline"],
  ["Nissan Frontier vs Ford Maverick", "Ford Ranger vs Ford Maverick", "Chevrolet Colorado vs Ford Maverick"],
  ["Chevrolet Silverado 1500 vs Ford Maverick", "Toyota Tacoma vs Ford Maverick", "Ford Maverick vs RAM 1500"],
];

const carMakes15 = [
  ["Toyota Tacoma vs Chevrolet Silverado 1500", "GMC Sierra 1500 vs GMC Sierra 2500HD", "Toyota Tundra vs Ford F-250 Super Duty"],
  ["Ford F-150 vs Chevrolet Colorado", "Nissan Titan vs RAM 1500", "Toyota Tundra vs Chevrolet Silverado 2500HD"],
  ["GMC Sierra 1500 vs Toyota Tacoma", "Chevrolet Silverado 1500 vs RAM 1500", "Chevrolet Silverado 1500 vs Honda Ridgeline"],
  ["Ford F-150 vs Chevrolet Silverado 1500", "GMC Sierra 1500 vs Chevrolet Silverado 1500", "GMC Sierra 1500 vs Chevrolet Colorado"],
];

const carMakes16 = [
  ["GMC Sierra 2500HD vs Ford F-250 super Duty", "Ford F-250 super Duty vs Chevrolet Silverado 2500HD", "GMC Sierra 2500HD RAM 2500"],
  ["Chevrolet Silverado 2500HD RAM 2500", "Ford F-350 super Duty vs RAM 3500", "GMC Sierra 2500HD vs Chevrolet Silverado 2500HD"],
  ["Ford F-350 Super Duty vs Chevrolet Silverado 3500HD", "Ford F-350 super Duty GMC Sierra 3500HD", "Ford F-250 super Duty Ford F-350 super Duty"],
  ["GMC Sierra 3500HD vs Chevrolet Silverado 3500HD", "Chevrolet Silverado 3500HD vs RAM 3500", "Chevrolet Silverado 3500HD vs RAM 3500"],
];

const carMakes17 = [
  ["Ford Transit Cargo vs RAM ProMaster", "Chevrolet Express Cargo vs Ford Transit Cargo", "Nissan NV200 vs RAM ProMaster City"],
  ["Nissan NV Cargo vs Nissan NV200", "Ford Transit Cargo vs Ford Transit Connect", "RAM ProMaster vs RAM ProMaster City"],
  ["Mercedes-Benz Sprinter vs RAM ProMaster", "Chevrolet Express Cargo vs RAM ProMaster", "Ford Transit Cargo vs Mercedes-Benz Sprinter Cargo"],
  ["Chevrolet Express Cargo vs Mercedes-Benz Sprinter Cargo", "Ford Transit Connect vs RAM ProMaster", "Chevrolet Express Cargo vs Ford Transit Connect"],
];

const carMakes18 = [
  ["Chrysler Pacifica vs Chevrolet Traverse", "Chrysler Pacifica vs Chevrolet Tahoe", "Chrysler Pacifica vs Chevrolet Suburban"],
  ["Honda Odyssey vs Chevrolet Traverse", "Toyota Sienna vs Subaru Ascent", "Chrysler Pacifica vs Nissan Quest"],
  ["Honda Odyssey vs Chevrolet Suburban", "Dodge Caravan vs Dodge Grand Caravan", "Toyota Sienna vs Volkswagen Atlas"],
  ["Toyota Sienna vs Mazda CX-90", "Toyota Sienna vs Kia Telluride", "Toyota Sienna vs Kia Carnival"],
];

const carMakes19 = [
  ["Honda Civic vs Honda Accord Hybrid", "Honda Civic vs Honda Civic Hybrid", "Toyota Corolla Hybrid vs Honda Civic Hybrid"],
  ["Toyota Corolla Hybrid vs Toyota Camry Hybrid", "Honda Accord Hybrid vs Honda CR-V Hybrid", "Toyota RAV4 Hybrid vs Honda CR-V Hybrid"],
  ["Honda Accord vs Honda Accord Hybrid", "Honda Civic vs Toyota Camry Hybrid", "Toyota Corolla vs Toyota Corolla Hybrid"],
  ["Toyota RAV4 Hybrid vs Hyundai Tucson Hybrid", "Toyota Corolla Hybrid vs Hyundai Elantra Hybrid", "Honda Accord Hybrid vs Hyundai Elantra Hybrid"],
];

const carMakes20 = [
  ["Lexus NX Hybrid vs Toyota RAV4 Hybrid", "Toyota Highlander Hybrid vs Lexus RX Hybrid", "Toyota Prius vs Toyota RAV4 Hybrid"],
  ["Toyota Venza vs Lexus NX Hybrid", "Toyota Highlander Hybrid vs Hyundai Santa Fe Hybrid", "Lexus NX Hybrid vs Lexus UX Hybrid"],
  ["Toyota Highlander Hybrid vs Toyota RAV4 Hybrid", "Toyota RAV4 Hybrid vs Hyundai Santa Fe Hybrid", "Lexus NX Hybrid vs Honda CR-V Hybrid"],
  ["Toyota Sienna vs Toyota Highlander Hybrid", "Toyota Highlander Hybrid vs Honda CR-V Hybrid", "BMW X5 vs Audi Q5 Hybrid Plug-in"],
];


export default function Home() {
  return (
    <>
      <ComapreCarCar />
      
      <ShoppingForUsedCar
                    cards={cards}
                    heading="Shop by body style"
                    subheading1=""
                    subheading2="" // You can remove this to hide it
               />
       <MostSearched title="Most searched vehicle comparison"/>     
       <CarModels title3="Electric Cars"   title2="Compare EVs"  carMakes={carMakes}/> 
       <CarModels title3="Hybrid SUVs"  carMakes={carMakes2}/> 
       <CarModels title3="Electric Trucks"  carMakes={carMakes3}/> 
       <CarModels title3="Compact Cars" title2="Compare Cars" carMakes={carMakes4}/> 
       <CarModels title3="Midsize Cars" carMakes={carMakes5}/> 
       <CarModels title3="Large Cars" carMakes={carMakes6}/>
       <CarModels title3="Luxury Cars" carMakes={carMakes7}/>
       <CarModels title3="Sports Cars" carMakes={carMakes8}/>
       <CarModels title3="Compare SUVs" title2="Compact SUVs" carMakes={carMakes9}/> 
       <CarModels title3="Midsize SUVs" carMakes={carMakes10}/> 
       <CarModels title3="Large SUVs" carMakes={carMakes11}/> 
       <CarModels title3="Crossover SUVs" carMakes={carMakes12}/> 
       <CarModels title3="Luxury SUVs" carMakes={carMakes13}/> 
       <CarModels title3="Compact Pickup Trucks" title2="Compare Trucks" carMakes={carMakes14}/> 
       <CarModels title3="Full Size Pickup Trucks" carMakes={carMakes15}/> 
       <CarModels title3="Heavy-Duty Trucks" carMakes={carMakes16}/> 
       <CarModels title3="Vans" title2="Compare Vans & Minivans" carMakes={carMakes17}/> 
       <CarModels title3="Minivans" carMakes={carMakes18}/> 
       <CarModels title3="Hybrid Cars" title2="Compare Hybrids" carMakes={carMakes19}/> 
       <CarModels title3="Hybrid SUVs" carMakes={carMakes20}/> 

        
    </>  
  );
}
