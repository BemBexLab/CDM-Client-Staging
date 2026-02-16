"use client";

import { useParams, notFound } from "next/navigation"; // Import useParams and notFound
import CarArchiveHero from "@/app/CarDealArchiveDynamic/components/CarArchiveHero";
import CarArchiveHero2 from "@/app/CarDealArchiveDynamic/components/CarArchiveHero2";
import CarArchiveHero3 from "@/app/CarDealArchiveDynamic/components/CarArchiveHero3";
import CarArchiveHero4 from "@/app/CarDealArchiveDynamic/components/CarArchiveHero4";
import CarArchiveHero5 from "@/app/CarDealArchiveDynamic/components/CarArchiveHero5";
import CarArchiveHero6 from "@/app/CarDealArchiveDynamic/components/CarArchiveHero6";
import CarArchiveHero7 from "@/app/CarDealArchiveDynamic/components/CarArchiveHero7";
import { carListings } from "@/app/Data/NewCarData"; // Import the car data
import CarArchiveHero8 from "../components/CarArchiveHero8";

export default function CarDealArchive() {
  const params = useParams(); // Use useParams to get the car id from the URL
  const id = Number(params?.id); // Convert the id to a number (since it will be a string by default)

  // Find the car in the carListings array that matches the id
  const car = carListings.find((c) => c.id === id);

  if (!car) return notFound(); // If no car is found, show the 404 page

  return (
    <>
      {/* Render the selected car's components */}
      <CarArchiveHero car={car} />
      <CarArchiveHero2 car={car} />
      <CarArchiveHero3 car={car} />
      <CarArchiveHero4 car={car} />
      <CarArchiveHero5 car={car} />
      <CarArchiveHero6 />
      <CarArchiveHero7 />
      <CarArchiveHero8 car={car}  />
    </>
  );
}
