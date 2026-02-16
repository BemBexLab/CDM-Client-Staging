// BuyingAUsedCar.tsx
import Image from "next/image"
import Link from "next/link"

type Article = {
  image: string
  alt: string
  title: string
  description: string
  link: string
}

type BuyingAUsedCarProps = {
  articles: Article[]
}

export default function BuyingAUsedCar({ articles }: BuyingAUsedCarProps) {
  return (
    <div className="grid grid-cols-12 py-8 mt-20">
      <div className="col-span-10 col-start-2">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 sm:gap-0">
          <div>
            <h2 className="self-stretch text-[#282828] text-center font-geist-mono font-bold text-[26px] md:text-[42px] capitalize">Buying A Used Car</h2>
            <div className="h-1 w-32 bg-[#7800B0] mt-2"></div>
          </div>
          <Link
            href="/articles"
            className="bg-[#7800B0] text-white px-6 py-2 rounded-full hover:bg-transparent border border-[#7800B0] hover:text-[#7800B0] transition-colors"
          >
            See all articles
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {articles.map((article, index) => (
            <div key={index} className="flex flex-col sm:flex-row gap-4">
              <div className="relative w-full sm:w-44 md:w-52 lg:w-64 xl:w-72 aspect-[5/4] sm:aspect-[4/3] md:aspect-[3/2] flex-shrink-0">
                <Image
                  src={article.image}
                  alt={article.alt}
                  fill
                  className="object-cover rounded-xl"
                />
              </div>
              <div className="flex-1">
                <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-2">
                  {article.title}
                </h3>
                <p className="text-gray-600 text-sm mb-2">{article.description}</p>
                <Link
                  href={article.link}
                  className="text-[#7800B0] font-medium hover:underline"
                >
                  Learn More
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
