type ShopEVsByMakeProps = {
  title: string;
  carMakes: string[][];
};

export default function ShopEVsByMake({ title, carMakes }: ShopEVsByMakeProps) {
  return (
    <div className="w-full max-w-[1611px] mx-auto px-4 sm:px-6 lg:px-40 pt-6 md:pt-10 lg:pt-16 overflow-x-hidden">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">
          {title}
        </h1>
        <div className="w-32 h-1 bg-[#7800B0]"></div>
      </div>

      {/* Responsive Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6 md:gap-8">
        {carMakes.flat().map((make, index) => (
          <div
            key={index}
            className="text-center py-4 px-2 sm:px-4 cursor-pointer hover:bg-gray-50 rounded-lg transition-colors border border-gray-100"
          >
            <span className="text-[#7800B0] font-bold text-base sm:text-lg">
              {make}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
