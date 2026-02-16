"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";

type Article = {
  image: string;
  alt: string;
  title: string;
  by: string;
  description: string;
};

type BuyingAUsedCarProps = {
  title: string;
  articles: Article[];
};

export default function AllArticles({ title, articles }: BuyingAUsedCarProps) {
  // Responsive: 3 cards/row on desktop, 2 on tablet, 1 on mobile
  const [cardsPerRow, setCardsPerRow] = useState(3);

  useEffect(() => {
    const updateLayout = () => {
      const width = window.innerWidth;
      if (width >= 1280) setCardsPerRow(3);
      else if (width >= 640) setCardsPerRow(2);
      else setCardsPerRow(1);
    };
    updateLayout();
    window.addEventListener("resize", updateLayout);
    return () => window.removeEventListener("resize", updateLayout);
  }, []);

  // Cards per page: 3 rows per page
  const CARDS_PER_PAGE = cardsPerRow * 3;
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    // If resizing reduces cards/page and currentPage is now out of range, go to last page
    const totalPages = Math.ceil(articles.length / CARDS_PER_PAGE);
    if (currentPage > totalPages) setCurrentPage(totalPages || 1);
    // eslint-disable-next-line
  }, [CARDS_PER_PAGE, articles.length]);

  const totalPages = Math.ceil(articles.length / CARDS_PER_PAGE);

  const paginatedArticles = articles.slice(
    (currentPage - 1) * CARDS_PER_PAGE,
    currentPage * CARDS_PER_PAGE
  );

  // Compact pagination as per your reference
  const getPagination = () => {
    const pages: (number | string)[] = [];
    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        Math.abs(i - currentPage) <= 1
      ) {
        pages.push(i);
      } else if (
        (i === currentPage - 2 && currentPage > 3) ||
        (i === currentPage + 2 && currentPage < totalPages - 2)
      ) {
        pages.push("...");
      }
    }
    return pages.filter((item, idx, arr) => (item === "..." ? arr[idx - 1] !== "..." : true));
  };

  return (
    <div className="w-full py-12 grid grid-cols-12 mt-20">
      {/* One column gap on both sides: col-start-2 col-end-12 */}
      <div className="col-span-10 col-start-2">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4 sm:gap-0">
          <div>
            <h2 className="self-stretch text-[#282828] text-center font-geist-mono font-bold text-[26px] md:text-[42px] capitalize mb-5">{title}</h2>
            <div className="h-1 w-32 bg-[#7800B0] mt-2" />
          </div>
          <Link
            href="/articles"
            className="bg-[#7800B0] text-white px-6 py-2 rounded-full hover:bg-transparent hover:text-[#7800B0] border border-[#7800B0] transition-colors duration-300"
          >
            See all articles
          </Link>
        </div>
        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
          {paginatedArticles.map((article, index) => (
            <div
              key={index}
              className="bg-[#EFE3F5] hover:bg-[#F5F1FF] rounded-xl overflow-hidden flex flex-col transition-all duration-300 group"
            >
              <div className="relative w-full aspect-[4/3] overflow-hidden">
                <Image
                  src={article.image}
                  alt={article.alt}
                  fill
                  className="object-cover transition-transform duration-500 ease-in-out group-hover:scale-105"
                />
              </div>
              <div className="p-2">
                <h3 className="text-lg font-semibold text-gray-800">
                  {article.title}
                </h3>
                <h3 className="text-xs font-semibold text-[#626262] mb-[10px] mt-[10px]">
                  {article.by}
                </h3>
                <h3 className="text-sm text-[#282828]">
                  {article.description}
                </h3>
              </div>
            </div>
          ))}
        </div>
        {/* Pagination */}
        <div className="flex gap-2 mt-10 justify-center">
          {getPagination().map((page, i) =>
            page === "..." ? (
              <span
                key={`ellipsis-${i}`}
                className="px-3 py-2 text-[#7800B0] font-medium text-sm"
              >
                ...
              </span>
            ) : (
              <button
                key={page}
                onClick={() => setCurrentPage(Number(page))}
                className={`border border-[#7800B0] text-[#7800B0] font-medium text-sm rounded-md px-4 py-2 transition-colors ${
                  currentPage === page
                    ? "bg-[#7800B0] text-white"
                    : "hover:bg-[#7800B0]/10"
                }`}
              >
                {String(page).padStart(2, "0")}
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
