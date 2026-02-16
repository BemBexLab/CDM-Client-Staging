import Image from "next/image"

const largeArticles = [
  {
    image: "/tipsandadvice/Rectangle 22.png",
    alt: "Orange sports car on a road with mountains in background",
    title: "The Best Sports Cars Under $30k to Buy in 2025",
    author: "Craig Fitzgerald",
    description: "You can buy some great sports cars with less than $30,000 to spend.",
  },
  {
    image: "/tipsandadvice/Rectangle 23.png",
    alt: "Silver SUV on a mountain road",
    title: "The Best Used SUVs Under $20,000 in 2025",
    author: "Craig Fitzgerald",
    description:
      "These days you won’t find a mainstream manufacturer without at least one SUV in its lineup.",
  },
]

const smallArticles = [
  {
    image: "/tipsandadvice/Rectangle 24.png",
    alt: "Silver sedan car",
    title: "Saturn Cars: Why Did GM's Different Kind of Car Company Fail?",
    author: "Chris Terry",
    description:
      "Saturn was a revolutionary car brand with ground-breaking ideas. So, what happened and why did it ultimately fail?",
  },
  {
    image: "/tipsandadvice/Rectangle 25.png",
    alt: "White SUV in a forest setting",
    title: "The Best Used SUVs of 2025",
    author: "Cherise Threewitt",
    description:
      "Finding the right used SUV can be daunting, which is why we’ve gathered a comprehensive list featuring well-rounded family...",
  },
  {
    image: "/tipsandadvice/Rectangle 26.png",
    alt: "White compact car",
    title: "The Best (and Cheapest) Small Cars to Buy in 2025",
    author: "Chris Teague",
    description:
      "Cars seem to be getting bigger and more expensive, but there are still plenty of cheap small cars available.",
  },
]

export default function ArticlesAdvice() {
  return (
    <div className="bg-[#EFE3F5] py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-black leading-tight capitalize font-geist-mono text-center">
          Articles & Advice
        </h2>
        <p className="text-[#626262] text-base sm:text-md md:text-lg text-center">
          Discover our library of in-depth articles and valuable advice
        </p>

        {/* First row - larger cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 mt-20">
          {largeArticles.map((article, idx) => (
            <div className="overflow-hidden" key={idx}>
              <div className="h-90 relative">
                <Image
                  src={article.image}
                  alt={article.alt}
                  fill
                  className="object-cover rounded-2xl"
                />
              </div>
              <div className="p-4">
                <h3 className="font-bold text-lg mb-1 text-black">
                  {article.title}
                </h3>
                <p className="text-sm text-gray-600 mb-2">by {article.author}</p>
                <p className="text-sm text-black">{article.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Second row - smaller cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {smallArticles.map((article, idx) => (
            <div className="overflow-hidden" key={idx}>
              <div className="h-48 relative">
                <Image
                  src={article.image}
                  alt={article.alt}
                  fill
                  className="object-cover rounded-2xl"
                />
              </div>
              <div className="p-4">
                <h3 className="font-bold text-lg mb-1 text-black">
                  {article.title}
                </h3>
                <p className="text-sm text-gray-600 mb-2">by {article.author}</p>
                <p className="text-sm text-black">{article.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
