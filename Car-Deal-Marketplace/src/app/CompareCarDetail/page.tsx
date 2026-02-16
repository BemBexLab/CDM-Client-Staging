import CDMDescription from "@/app/CompareCarDetail/components/CDMDescription";
import CompareEVS from "@/app/CompareCarDetail/components/ComapreEVs";
import CompareCarCards from "@/app/CompareCarDetail/components/CompareCarCards";
import VehicleCompare from "@/app/CompareCarDetail/components/CompareSection";
import CarModels from "@/app/CompareCar/components/CarModels";
import MostSearched from "@/app/CompareCar/components/MostSearched";
import NewCarHero from "@/app/NewCar/components/NewCarHero";

const cars = [
  {
    id: 1,
    title: "Volkswagen Jetta Base",
    price: "$10,995",
    mileage: "43,180 miles",
    dealType: "Great Deal",
    location: "Honolulu, HI",
    image: "/ComapreCar/image (13).svg",
  },
  {
    id: 2,
    title: "Volkswagen Jetta SE",
    price: "$10,995",
    mileage: "43,180 miles",
    dealType: "Great Deal",
    location: "Northfield, MN",
    image: "/ComapreCar/image (14).svg",
  },
  {
    id: 3,
    title: "Volkswagen Jetta 18T Sport FWD",
    price: "$10,995",
    mileage: "43,180 miles",
    dealType: "Great Deal",
    location: "Naugatuck, CT",
    image: "/ComapreCar/image (15).svg",
  },
  {
    id: 4,
    title: "Volkswagen Jetta Base",
    price: "$10,995",
    mileage: "43,180 miles",
    dealType: "Great Deal",
    location: "Honolulu, HI",
    image: "/ComapreCar/image (15).svg",
  },
];

const cars2 = [
  {
    id: 1,
    title: "Volkswagen Jetta Base",
    price: "$21,990",
    mileage: "24,424 miles",
    dealType: "Great Deal",
    location: "Honolulu, HI",
    image: "/ComapreCar/image (16).svg",
  },
  {
    id: 2,
    title: "Toyota Camry LE FWD",
    price: "$18,500",
    mileage: "50,951 miles",
    dealType: "Great Deal",
    location: "Northfield, MN",
    image: "/ComapreCar/image (17).svg",
  },
  {
    id: 3,
    title: "Toyota Camry SE",
    price: "$13,151",
    mileage: "62,137 miles",
    dealType: "Great Deal",
    location: "Naugatuck, CT",
    image: "/ComapreCar/image (18).svg",
  },
  {
    id: 4,
    title: "Volkswagen Jetta Base",
    price: "$10,995",
    mileage: "43,180 miles",
    dealType: "Great Deal",
    location: "Honolulu, HI",
    image: "/ComapreCar/image (15).svg",
  },
];

const carMakes = [
  ["Audi A4 vs Toyota Camry", "Volkswagen Golf GTI vs Toyota Camry", "Hyundai Sonata vs Toyota Camry"],
  ["Toyota Camry vs Chevrolet Impala", "Hyundai Sonata vs Volkswagen Jetta", "Mercedes-Benz E-Class vs Volkswagen Jetta"],
  ["Toyota Camry vs BMW 5 Series", "Mercedes-Benz S-Class vs Volkswagen Jetta", "Volkswagen Jetta vs BMW 5 Series"],
  ["Toyota Camry vs Chevrolet Cruze", "Hyundai Elantra vs Toyota Camry", "Toyota Camry vs Kia K5"],
  ["Mercedes-Benz E-Class vs Toyota Camry", "Toyota Camry vs Honda Civic Hatchback", "Volkswagen Jetta vs Kia K5"],
  ["Volkswagen Jetta vs Chevrolet Cruze", "Hyundai Elantra vs Volkswagen Jetta", "Volkswagen Golf GTI vs Volkswagen Jetta"],
  ["Toyota Prius vs Volkswagen Jetta", "Mercedes-Benz S-Class vs Toyota Camry", "Toyota Camry vs Chevrolet Malibu"],
  ["Toyota Camry vs MINI Cooper", "Volkswagen Jetta vs Subaru Impreza"],
 
];

const carMakes2 = [
  ["Jetta TDI vs Camry TRD FWD", "Jetta TDI vs Camry XSE", "Camry XLE V6 vs Jetta TDI"],

  
 
];

const carMakes3 = [
  ["2024 Honda Civic vs 2020 Volkswagen Jetta", "2022 Kia K5 vs 2021 Volkswagen Jetta", "2023 Toyota Prius 2024 Toyota Camry"],
  ["2023 Toyota Prius vs 2020 Volkswagen Jetta", "2021 Honda Civic vs 2023 Volkswagen Jetta", "2021 Mercedes-Benz E-Class vs 2023 Toyota Camry"],
  ["2023 Toyota Camry vs 2023 Volkswagen Jetta", "2023 Volkswagen Jetta vs 2019 Volkswagen Golf GTI", "2023 Honda Civic Hatchback vs 2024 Volkswagen Jetta"],
  ["2023 Hyundai Elantra vs 2023 Toyota Camry", "2022 Acura Integra vs 2023 Volkswagen Jetta", "2023 Toyota Prius vs 2023 Toyota Camry"],
  ["2022 BMW 4 Series vs 2023 Volkswagen Jetta", "2023 Hyundai Elantra vs 2023 Volkswagen Jetta", "2021 Audi A4 vs 2023 Volkswagen Jetta"],
  ["2022 Volkswagen Jetta vs 2023 Hyundai Elantra", "2022 Toyota Camry vs 2022 Acura Integra", "2022 BMW 4 Series vs 2022 Toyota Camry"],
  ["2021 Toyota Prius vs 2022 Mercedes-Benz E-Class", "2021 Toyota Prius vs 2021 Volkswagen Jetta", "2023 Toyota Prius vs 2023 Volkswagen Jetta"],
  ["2021 Volkswagen Jetta vs 2023 MINI Cooper", "2022 Volkswagen Jetta vs 2022 Chevrolet Malibu", "2021 Honda Accord vs 2022 Toyota Camry"],
  ["2021 Toyota Camry vs 2022 BMW 5 Series", "2021 Volkswagen Jetta vs 2021 Honda Accord", "2021 Toyota Camry vs 2021 Subaru Impreza"],
  ["2020 Volkswagen Jetta vs 2022 BMW 3 Series", "2021 Volkswagen Jetta vs 2022 Toyota Prius", "2021 Honda Accord vs 2021 Volkswagen Jetta"],
  ["2017 Toyota Camry vs 2022 BMW 5 Series", "2021 Volkswagen Jetta vs 2021 Mercedes-Benz E-Class", "2020 Volkswagen Jetta vs 2021 Toyota Camry"],
  ["2021 Kia K5 vs 2024 Toyota Camry", "2021 Honda Accord vs 2023 Toyota Camry", "2021 Audi A3 vs 2021 Toyota Camry"],
  ["2022 Toyota Camry vs 2023 Subaru Impreza", "2023 BMW 5 Series vs 2023 Volkswagen Jetta", "2021 Toyota Camry vs 2023 Volkswagen Jetta"],
  ["2021 Hyundai Sonata vs 2021 Volkswagen Jetta", "2023 Honda Civic vs 2023 Volkswagen Jetta", "2023 Volkswagen Jetta vs 2018 Honda Civic"],
  ["2021 Toyota Camry vs 2022 Kia K5", "2021 Toyota Camry vs 2021 Honda Accord", "2023 Volkswagen Jetta vs 2020 Toyota Camry"],
  ["2023 Honda Civic vs 2020 Volkswagen Jetta", "2023 Audi A3 vs 2023 Volkswagen Jetta", "2023 Toyota Camry vs 2023 Hyundai Sonata"],
  ["2023 Toyota Camry vs 2023 Kia K5", "2021 Hyundai Sonata vs 2022 Toyota Camry", "2022 BMW 5 Series vs 2022 Honda Accord"],
  ["2023 BMW 5 Series vs 2022 Toyota Camry", "2021 Volkswagen Jetta vs 2021 Mercedes-Benz E-Class", "2019 Kia K5 vs 2022 Volkswagen Jetta"],
  ["2021 Toyota Camry vs 2021 Honda Civic Hatchback", "2021 Toyota Camry vs 2021 Honda Civic Hatchback", "2021 Toyota Camry vs 2022 Mercedes-Benz E-Class"],
  ["2021 Volkswagen Jetta vs 2021 Honda Accord", "2021 Honda Accord vs 2022 Toyota Camry", "2021 Hyundai Sonata vs 2022 Toyota Camry"],
  ["2021 Volkswagen Jetta vs 2022 MINI Cooper", "2021 Toyota Camry vs 2022 MINI Cooper", "2021 Volkswagen Jetta vs 2022 Mercedes-Benz G-Class"]
]
;

export default function Home() {
  return (
    <>
      <NewCarHero
        title="Volkswagen Jetta vs Toyota Camry"
        imageSrc="/HeroSectionsMainImages/comparecardetail.png"
        imageAlt="Shiny New Car"
      />
      <VehicleCompare />
      <CompareEVS />
      <CompareCarCards mainTitle="2025 Volkswagen Jetta For Sale" carsData={cars} />
      <CompareCarCards mainTitle="2025 Toyota Camry for Sale" carsData={cars2} />
      <CDMDescription />
      <MostSearched title="Popular vehicle comparisons"/>     
      <CarModels title2="Similar Comparisons"  carMakes={carMakes}/>
      <CarModels title2="Popular trims"  carMakes={carMakes2}/>
      <CarModels title2="Similar Comparisons by Year"  carMakes={carMakes3}/>
    </>  
  );
}