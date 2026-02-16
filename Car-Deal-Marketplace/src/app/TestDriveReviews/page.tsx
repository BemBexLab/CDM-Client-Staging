import SellingYourCar from "@/app/TestDriveReviews/components/SellingYourCar";
import BuyingAUsedCar from "@/app/TestDriveReviews/components/BuyingAUsedCar";
import TestDriveReviewsHero from "@/app/TestDriveReviews/components/TestDriveReviewsHero";
import FAQ from "@/app/UsedCar/components/FAQ";

export default function Home() {
  const articles = [
    {
      image: "/TestDriveReviews/Rectangle 15 (1).png",
      alt: "SUV vehicle",
      title: "The Best Used Cars Under $5,000 in 2025",
      description:
        "Exotic cars notwithstanding, you can get just about any used car you'd like for less than $5,000. We've combed CarGurus' listings for the best possible vehicle for your buck, in every vehicle class we",
      link: "/articles/best-used-cars-under-5000",
    },
    {
      image: "/TestDriveReviews/Rectangle 15 (2).png",
      alt: "Mercedes-Benz eSprinter",
      title: "2025 Mercedes-Benz eSprinter Pricing, Specs, and Release Dat",
      description:
        "The Mercedes-Benz eSprinter enters its second year of production with multiple updates. Most notable are two propulsion-battery options and a new short-wheelbase variant.",
      link: "/articles/mercedes-benz-esprinter",
    },
    {
      image: "/TestDriveReviews/Rectangle 15 (3).png",
      alt: "Nissan truck",
      title: "The Best Trucks Under $25,000 in 2025",
      description:
        "New trucks cost more than ever, but the prices of used ones finally seem to be cooling. You still can't find the latest and fanciest full-sizes for budget prices, but fortunately, there are plenty of good",
      link: "/articles/best-trucks-under-25000",
    },
    {
      image: "/TestDriveReviews/Rectangle 15 (4).png",
      alt: "Toyota Tacoma",
      title: "2023 Toyota Tacoma Towing Capacity",
      description:
        "For 2023, the midsize Toyota Tacoma can tow up to 6,800 pounds.",
      link: "/articles/toyota-tacoma-towing-capacity",
    },
  ];

  const articles2 = [
    {
      image: "/TestDriveReviews/Rectangle 15 (5).png",
      alt: "SUV vehicle",
      title: "2025 Mercedes-Benz eSprinter Pricing, Specs, and Release ...",
      description:
        "The Mercedes-Benz eSprinter enters its second year of production with multiple updates. Most notable are two propulsion-battery options and a new short-wheelbase variant.",
      link: "/articles/best-used-cars-under-5000",
    },
    {
      image: "/TestDriveReviews/Rectangle 15 (6).png",
      alt: "Mercedes-Benz eSprinter",
      title: "2025 Mercedes-Benz eSprinter Pricing, Specs, and Release Dat",
      description:
        "The Mercedes-Benz eSprinter enters its second year of production with multiple updates. Most notable are two propulsion-battery options and a new short-wheelbase variant.",
      link: "/articles/mercedes-benz-esprinter",
    },
    {
      image: "/TestDriveReviews/Rectangle 15 (7).png",
      alt: "Nissan truck",
      title: "The Best Trucks Under $25,000 in 2025",
      description:
        "New trucks cost more than ever, but the prices of used ones finally seem to be cooling. You still can't find the latest and fanciest full-sizes for budget prices, but fortunately, there are plenty of good",
      link: "/articles/best-trucks-under-25000",
    },
    {
      image: "/TestDriveReviews/Rectangle 15 (7).png",
      alt: "Toyota Tacoma",
      title: "2023 Toyota Tacoma Towing Capacity",
      description:
        "For 2023, the midsize Toyota Tacoma can tow up to 6,800 pounds.",
      link: "/articles/toyota-tacoma-towing-capacity",
    },
  ];

    const articles3 = [
    {
      image: "/TestDriveReviews/Rectangle 15 (8).png",
      alt: "SUV vehicle",
      title: "The Truth About Trade-Ins",
     
  
    },
    {
      image: "/TestDriveReviews/selling2 (2).png",
      alt: "Mercedes-Benz eSprinter",
      title: "Selling a Leased Car: Dealership vs Private vs Online",
      
  
    },
    {
      image: "/TestDriveReviews/selling1 (2).png",
      alt: "Nissan truck",
      title: "Understanding Taxes When Buying and Selling a Car",
      
    
    },
    {
      image: "/TestDriveReviews/Rectangle 15 (8).png",
      alt: "Toyota Tacoma",
      title: "Car Title Signed But Never Transferred: Here’s What to Do",
  
    },
  ];

      const articles4 = [
    {
      image: "/TestDriveReviews/expertreviews (1).png",
      alt: "SUV vehicle",
      title: "2025 Volkswagen Golf R Review",
     
  
    },
    {
      image: "/TestDriveReviews/expertreviews (2).png",
      alt: "Mercedes-Benz eSprinter",
      title: "2025 Volkswagen Golf GTI Review and Video",
      
  
    },
    {
      image: "/TestDriveReviews/expertreviews (3).png",
      alt: "Nissan truck",
      title: "2025 Nissan Pathfinder Review",
      
    
    },
    {
      image: "/TestDriveReviews/expertreviews (4).png",
      alt: "Toyota Tacoma",
      title: "2025 Chevrolet Traverse Review",
  
    },
  ];

  const articles5 = [
    {
      image: "/TestDriveReviews/previews4.png",
      alt: "SUV vehicle",
      title: "2025 Volkswagen Golf R Review",
     
  
    },
    {
      image: "/TestDriveReviews/previews3.png",
      alt: "Mercedes-Benz eSprinter",
      title: "2025 Volkswagen Golf GTI Review and Video",
      
  
    },
    {
      image: "/TestDriveReviews/previews1.png",
      alt: "Nissan truck",
      title: "2025 Nissan Pathfinder Review",
      
    
    },
    {
      image: "/TestDriveReviews/previews.png",
      alt: "Toyota Tacoma",
      title: "2025 Chevrolet Traverse Review",
  
    },
  ];

   const articles6 = [
    {
      image: "/TestDriveReviews/best.png",
      alt: "SUV vehicle",
      title: "2025 Volkswagen Golf R Review",
     
  
    },
    {
      image: "/TestDriveReviews/best1.png",
      alt: "Mercedes-Benz eSprinter",
      title: "2025 Volkswagen Golf GTI Review and Video",
      
  
    },
    {
      image: "/TestDriveReviews/best2.png",
      alt: "Nissan truck",
      title: "2025 Nissan Pathfinder Review",
      
    
    },
    {
      image: "/TestDriveReviews/best3.png",
      alt: "Toyota Tacoma",
      title: "2025 Chevrolet Traverse Review",
  
    },
  ];

    const articles7 = [
    {
      image: "/TestDriveReviews/best.png",
      alt: "SUV vehicle",
      title: "2025 Volkswagen Golf R Review",
     
  
    },
    {
      image: "/TestDriveReviews/shopping (2).png",
      alt: "Mercedes-Benz eSprinter",
      title: "2025 Volkswagen Golf GTI Review and Video",
      
  
    },
    {
      image: "/TestDriveReviews/shopping (3).png",
      alt: "Nissan truck",
      title: "2025 Nissan Pathfinder Review",
      
    
    },
    {
      image: "/TestDriveReviews/shopping (4).png",
      alt: "Toyota Tacoma",
      title: "2025 Chevrolet Traverse Review",
  
    },
  ];

    const articles8 = [
    {
      image: "/TestDriveReviews/negotiating (1).png",
      alt: "SUV vehicle",
      title: "2025 Volkswagen Golf R Review",
     
  
    },
    {
      image: "/TestDriveReviews/negotiating (2).png",
      alt: "Mercedes-Benz eSprinter",
      title: "2025 Volkswagen Golf GTI Review and Video",
      
  
    },
    {
      image: "/TestDriveReviews/negotiating (3).png",
      alt: "Nissan truck",
      title: "2025 Nissan Pathfinder Review",
      
    
    },
    {
      image: "/TestDriveReviews/negotiating (4).png",
      alt: "Toyota Tacoma",
      title: "2025 Chevrolet Traverse Review",
  
    },
  ];


  return (
    <>
      <TestDriveReviewsHero />
      <BuyingAUsedCar articles={articles} />
      <BuyingAUsedCar articles={articles2} />
      <SellingYourCar title="Selling your car" articles={articles3} />
      <SellingYourCar title="Latest expert reviews" articles={articles4} />
      <SellingYourCar title="Previews" articles={articles5} />
      <SellingYourCar title="Best by Catogary" articles={articles6} />
      <SellingYourCar title="Shopping & negotiating" articles={articles7} />
      <SellingYourCar title="Shopping & negotiating" articles={articles8} />
      <FAQ />
      
    </>
  );
}
