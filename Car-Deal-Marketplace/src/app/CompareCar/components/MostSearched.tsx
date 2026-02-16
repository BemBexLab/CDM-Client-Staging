

type ShopEVsByMakeProps = {
  title?: string;


};

export default function MostSearched({ title }: ShopEVsByMakeProps) {
  return (
    <div className="w-full max-w-[1611px] mx-auto px-4 sm:px-6 lg:px-40 pt-6 md:pt-10 lg:pt-16 overflow-x-hidden">
      {/* Header */}
      <div className="mb-2">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">
          {title}
        </h1>
        <div className="w-32 h-1 bg-[#7800B0]"></div>
      </div>
      <br />
    
    
 
      

    </div>
  );
}
