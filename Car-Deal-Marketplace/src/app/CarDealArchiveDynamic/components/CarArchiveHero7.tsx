"use client";
import React from "react";

type PriceDatum = {
  date: string;
  [key: string]: string | number;
};
type LineDef = {
  key: string;
  color: string;
};

const priceData: PriceDatum[] = [
  { date: 'Dec 24', '2025 Jetta': 26500, '2024 Jetta': 23000, 'CarGurus Index': 21500, '2023 Jetta': 20000, '2022 Jetta': 19500 },
  { date: 'Jan 25', '2025 Jetta': 26300, '2024 Jetta': 22900, 'CarGurus Index': 21300, '2023 Jetta': 19900, '2022 Jetta': 19450 },
  { date: 'Feb 25', '2025 Jetta': 26200, '2024 Jetta': 22850, 'CarGurus Index': 21250, '2023 Jetta': 19880, '2022 Jetta': 19400 },
  { date: 'Mar 25', '2025 Jetta': 26250, '2024 Jetta': 22920, 'CarGurus Index': 21310, '2023 Jetta': 19930, '2022 Jetta': 19500 },
  { date: 'Apr 25', '2025 Jetta': 26450, '2024 Jetta': 23100, 'CarGurus Index': 21400, '2023 Jetta': 20000, '2022 Jetta': 19600 },
  { date: 'May 25', '2025 Jetta': 26800, '2024 Jetta': 23200, 'CarGurus Index': 21550, '2023 Jetta': 20100, '2022 Jetta': 19700 }
];

const lineDefs: LineDef[] = [
  { key: "2025 Jetta", color: "#7CB5EC" },
  { key: "2024 Jetta", color: "#F7A35C" },
  { key: "CarGurus Index", color: "#8085E9" },
  { key: "2023 Jetta", color: "#90ED7D" },
  { key: "2022 Jetta", color: "#434348" },
];

const SVG_WIDTH = 1040;
const SVG_HEIGHT = 470;

const allPrices = priceData.flatMap(d =>
  lineDefs.map(l => d[l.key] as number)
);
const yMin = Math.floor((Math.min(...allPrices) - 500) / 500) * 500;
const yMax = Math.ceil((Math.max(...allPrices) + 500) / 500) * 500;

function getMargins(width: number) {
  // Wider left/right margins for very small screens
  if (width < 370) return { top: 24, right: 30, bottom: 50, left: 60 };
  if (width < 420) return { top: 24, right: 38, bottom: 55, left: 70 };
  if (width < 650) return { top: 30, right: 45, bottom: 65, left: 85 };
  if (width < 900) return { top: 30, right: 65, bottom: 65, left: 100 };
  return { top: 30, right: 20, bottom: 65, left: 120 };
}

function getX(i: number, n: number, width: number, marginLeft: number, marginRight: number) {
  return marginLeft + (i / (n - 1)) * (width - marginLeft - marginRight);
}
function getY(val: number, height: number, marginTop: number, marginBottom: number) {
  return marginTop + ((yMax - val) / (yMax - yMin)) * (height - marginTop - marginBottom);
}
function linePath(key: string, width: number, height: number, marginLeft: number, marginRight: number, marginTop: number, marginBottom: number): string {
  return priceData
    .map((d, i) => `${getX(i, priceData.length, width, marginLeft, marginRight)},${getY(d[key] as number, height, marginTop, marginBottom)}`)
    .join(" ");
}

export default function CarArchiveHero7() {
  const [containerWidth, setContainerWidth] = React.useState(SVG_WIDTH);

  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleResize() {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
    }
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const chartHeight =
    containerWidth > 600
      ? SVG_HEIGHT
      : Math.max(260, Math.round(containerWidth * (SVG_HEIGHT / SVG_WIDTH)));

  const MARGIN = getMargins(containerWidth);

  // Responsive font sizes
  const labelFont = containerWidth < 400 ? 11 : containerWidth < 600 ? 13 : 16;
  const yLabelFont = containerWidth < 400 ? 11 : containerWidth < 600 ? 13 : 16;

  return (
    <section className="w-full flex flex-col items-center bg-white py-5  max-w-[1300px] max-md:px-5 mx-auto  md:mt-16">
      {/* Heading */}
      <h2 className="text-[20px] md:text-[26px] font-semibold text-[#232323] mb-3 md:mb-6 w-full tracking-tight leading-[1.13]">
        2025 Volkswagen Jetta Pricing
      </h2>

      {/* Stat Badges */}
      <div className="flex flex-wrap gap-2 md:gap-2 mb-5 w-full">
        <div className="py-4 px-6 text-[10px] sm:text-[16px] md:text-[15px] text-[#232323] font-medium rounded-full border-[1px] border-gray-200">
          Original MSRP <span className="text-[#7800B0] font-bold ml-4">$22,495 to $29,000</span>
        </div>
        <div className="py-4 px-6 text-[10px] sm:text-[16px] md:text-[15px] text-[#232323] font-medium rounded-full border-[1px] border-gray-200">
          AVERAGE PRICE ON CG <span className="text-[#7800B0] font-bold ml-4">$24,762</span>
        </div>
        <div className="py-4 px-6 text-[13px] sm:text-[16px] md:text-[15px] text-[#232323] font-medium rounded-full border-[1px] border-gray-200">
          Price range <span className="text-[#7800B0] font-bold ml-4">$23,327 to $24,876</span>
        </div>
        <div className=" py-4 px-6 text-[10px] sm:text-[16px] md:text-[15px] text-[#232323] font-medium rounded-full border-[1px] border-gray-200">
          YoY price change <span className="text-[#7800B0] font-bold md:ml-4">$23,700 to $24,778</span>
        </div>
      </div>

      {/* Chart + Legend */}
      <div
        className="flex flex-col lg:flex-row w-full items-center justify-center gap-6"
        ref={containerRef}
        style={{ overflow: 'visible' }}
      >
        {/* Chart */}
        <div className="bg-white flex-1 w-full max-w-full" style={{ overflow: 'visible' }}>
          <svg
            width="100%"
            height={chartHeight}
            viewBox={`0 0 ${containerWidth} ${chartHeight}`}
            className="block"
            style={{ minWidth: 0, overflow: 'visible', display: 'block' }}
            preserveAspectRatio="none"
          >
            {/* Y Axis grid lines and labels */}
            {Array.from({ length: 6 }).map((_, i) => {
              const yVal = yMin + ((yMax - yMin) / 5) * i;
              const y = getY(yVal, chartHeight, MARGIN.top, MARGIN.bottom);
              return (
                <g key={yVal}>
                  <line
                    x1={MARGIN.left}
                    x2={containerWidth - MARGIN.right}
                    y1={y}
                    y2={y}
                    stroke="#ededed"
                    strokeWidth={1.1}
                  />
                  <text
                    x={MARGIN.left - (containerWidth < 370 ? 2 : 12)}
                    y={y + 7}
                    textAnchor="end"
                    fontSize={labelFont}
                    fill="#232323"
                    fontWeight={700}
                    style={{ fontFamily: "inherit", whiteSpace: 'nowrap' }}
                  >
                    ${yVal.toLocaleString()}
                  </text>
                </g>
              );
            })}
            {/* Y axis label */}
            {containerWidth > 320 && (
              <text
                x={MARGIN.left < 20 ? 8 : 15}
                y={chartHeight / 2}
                textAnchor="middle"
                fontSize={yLabelFont}
                fill="#232323"
                fontWeight={700}
                style={{ fontFamily: "inherit", whiteSpace: 'nowrap' }}
                transform={`rotate(-90, ${MARGIN.left < 20 ? 8 : 15}, ${chartHeight / 2})`}
              >
                Price (US $)
              </text>
            )}
            {/* X Axis labels */}
            {priceData.map((d, i) => (
              <text
                key={d.date}
                x={getX(i, priceData.length, containerWidth, MARGIN.left, MARGIN.right)}
                y={chartHeight - MARGIN.bottom + (containerWidth < 400 ? 14 : 24)}
                textAnchor={
                  i === priceData.length - 1
                    ? 'end'
                    : i === 0
                    ? 'start'
                    : 'middle'
                }
                fontSize={labelFont}
                fill="#232323"
                fontWeight={700}
                style={{ fontFamily: "inherit", whiteSpace: 'nowrap' }}
              >
                {d.date}
              </text>
            ))}
            {/* Axes */}
            <line
              x1={MARGIN.left}
              y1={MARGIN.top}
              x2={MARGIN.left}
              y2={chartHeight - MARGIN.bottom}
              stroke="#232323"
              strokeWidth={2}
            />
            <line
              x1={MARGIN.left}
              y1={chartHeight - MARGIN.bottom}
              x2={containerWidth - MARGIN.right}
              y2={chartHeight - MARGIN.bottom}
              stroke="#232323"
              strokeWidth={2}
            />
            {/* All lines */}
            {lineDefs.map(def => (
              <polyline
                key={def.key}
                fill="none"
                stroke={def.color}
                strokeWidth={def.key === "2025 Jetta" ? 4 : 2.5}
                points={linePath(def.key, containerWidth, chartHeight, MARGIN.left, MARGIN.right, MARGIN.top, MARGIN.bottom)}
                style={{ filter: def.key === "2025 Jetta" ? "drop-shadow(0 0 2px #74A7F8)" : "" }}
              />
            ))}
          </svg>
        </div>
        {/* Legend */}
        <div
          className="flex flex-row flex-wrap justify-center lg:flex-col bg-white rounded-3xl border border-[#ededed] shadow-[0_1px_8px_0_rgba(10,10,40,0.07)] items-center w-full lg:w-[230px] mt-4 lg:mt-0"
          style={{
            minHeight: containerWidth > 1024 ? `${SVG_HEIGHT - 30}px` : "unset",
            padding: containerWidth < 500 ? "15px 0" : "30px 0",
          }}
        >
          {lineDefs.map((item, i) => (
            <React.Fragment key={item.key}>
              <div className="flex flex-col items-center gap-1 w-1/2 lg:w-full px-1 lg:px-5 mb-2 lg:mb-0">
                <span
                  className="inline-block w-[45px] h-3 sm:w-[85px] sm:h-5 md:w-[120px] md:h-7 rounded-[16px]"
                  style={{ background: item.color }}
                ></span>
                <span className="text-[11px] sm:text-[13px] md:text-[16px] font-normal text-[#232323] text-center" style={{ whiteSpace: 'nowrap' }}>
                  {item.key}
                </span>
              </div>
              {i !== lineDefs.length - 1 && (
                <div className="hidden lg:block w-[68%] mx-auto border-t border-[#ededed] my-2"></div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
