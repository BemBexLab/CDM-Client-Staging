"use client"

import { cards } from "@/app/Data/BodyTypeData";
import Image from "next/image";
import { useRouter } from 'next/navigation';

export default function DiscoverByBody() {
  // Card data with image URL and title
  const router = useRouter();

  const onCardClick = (title: string) => {
    // Navigate to AllCars page with bodyTypes query and open body filter
    const q = new URLSearchParams();
    q.set('bodyTypes', title);
    q.set('open', 'body');
    router.push(`/AllCars?${q.toString()}`);
  }

  return (
    <section className="flex max-w-full md:max-w-[1612px] mx-auto flex-col items-center gap-12 px-4 md:px-0 mt-30">
      <div className="flex w-full max-w-[1586px] flex-col items-center gap-11 px-2">
        <div className="self-stretch text-[#282828] text-center font-geist-mono text-2xl md:text-[26px] font-bold capitalize">
          Browse by Body Type
        </div>

        {/* Grid container wrapped with extra padding for outer spacing */}
        <div className="w-full px-6 md:px-12 lg:px-32">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full">
            {cards.map(({ title, imgSrc, body }) => (
              <div
                key={title}
                onClick={() => onCardClick(body ?? title)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onCardClick(body ?? title); }}
                className="flex flex-col border border-[#EEEEEE] rounded-lg cursor-pointer font-bold text-black hover:text-white transition-colors px-12 group"
              >
                <div className="group-hover:text-[#7800B0] py-4 text-center font-geist-mono text-lg md:text-xl text-black">
                  {title}
                </div>
                <Image
                  src={imgSrc}
                  alt={title}
                  width={400} // Set an explicit width
                  height={300} // Set an explicit height to match aspect [4/3]
                  className="w-full aspect-[4/3] object-contain rounded-t-lg group-hover:scale-160 transform transition-transform duration-300 ease-in-out"
                  style={{ height: "auto" }} // Optional: maintains responsiveness
                  loading="lazy"
                />
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
