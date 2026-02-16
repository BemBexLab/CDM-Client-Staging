import Button from "@/components/Button";

export default function SellYourCarWithCarDeal() {
  return (
    <section className="max-w-[1200px] mx-auto flex items-start justify-center px-4 relative pt-6 md:pt-10 lg:pt-16 overflow-visible">
  {/* Purple background container */}
  <div className="relative bg-[#EFE3F5] w-full rounded-lg flex flex-col justify-center items-center gap-6 px-6 py-12 text-center">
    {/* Text content */}
    <div className="flex flex-col items-center gap-5 z-10">
      <h2 className="text-[#282828] font-geist-mono font-bold text-[36px] md:text-[42px] capitalize">
        Sell your car with car deal marketplace
      </h2>
      <p className="text-[#626262] font-geist-mono md:text-[16px] font-normal ">
        Compare instant offer all in one place, and choose your best price.
      </p>
    </div>

    {/* Button */}
    <Button className="bg-[#7800B0] text-white rounded-full px-8  text-[16px] md:text-[20px] font-geist-mono capitalize hover:bg-[#5a0080] transition z-10">
      Get your offer
    </Button>
  </div>
</section>

  );
}
