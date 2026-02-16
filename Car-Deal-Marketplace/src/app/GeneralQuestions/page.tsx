import CarForum from "@/app/GeneralQuestions/Components/AllQuestionsPage";
import NewCarHero from "@/app/NewCar/components/NewCarHero";


export default function Home() {
  return (
    <>
      <NewCarHero
        title="General Questions"
        imageSrc="/HeroSectionsMainImages/GeneralQuestions.png"
        imageAlt="Shiny New Car"
      />
      <CarForum />
    </>  
  );
}      