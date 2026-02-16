import Image from "next/image";

export default function ArticleCategories() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 mt-20">
      <div className="text-center mb-8">
        <h2 className="self-stretch text-[#282828] text-center font-geist-mono font-bold text-[26px] md:text-[42px] capitalize ">Article Categories</h2>
        <div className="h-1 w-34 bg-[#7800B0] mx-auto"></div>
      </div>

      {/* First row: 3 cards centered */}
      <div className="flex flex-wrap justify-center gap-6 mb-6">
        <div className="bg-[#EFE3F5] hover:bg-[#F5F1FF] rounded-lg p-6 w-64 flex flex-col items-center">
          <Image src="/tipsandadvice/image 31 (traced).png" alt="News" width={40} height={40} />
          <span className="mt-2 text-sm font-medium text-black">News</span>
        </div>
        <div className="bg-[#EFE3F5] hover:bg-[#F5F1FF] rounded-lg p-6 w-64 flex flex-col items-center">
          <Image src="/tipsandadvice/image 32 (traced).png" alt="Buying Guides" width={40} height={40} />
          <span className="mt-2 text-sm font-medium text-black">Buying Guides</span>
        </div>
        <div className="bg-[#EFE3F5] hover:bg-[#F5F1FF] rounded-lg p-6 w-64 flex flex-col items-center">
          <Image src="/tipsandadvice/image 33 (traced).png" alt="Maintenance" width={40} height={40} />
          <span className="mt-2 text-sm font-medium text-black">Ownership and Maintenance</span>
        </div>
      </div>

      {/* Second row: 2 cards centered */}
      <div className="flex flex-wrap justify-center gap-6">
        <div className="bg-[#EFE3F5] hover:bg-[#F5F1FF] rounded-lg p-6 w-64 flex flex-col items-center">
          <Image src="/tipsandadvice/image 34 (traced).png" alt="Selling" width={40} height={40} />
          <span className="mt-2 text-sm font-medium text-black">Selling</span>
        </div>
        <div className="bg-[#EFE3F5] hover:bg-[#F5F1FF] rounded-lg p-6 w-64 flex flex-col items-center">
          <Image src="/tipsandadvice/image 35 (traced).png" alt="Shopping" width={40} height={40} />
          <span className="mt-2 text-sm font-medium text-black">Shopping</span>
        </div>
      </div>
    </div>
  );
}
