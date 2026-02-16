import React from "react";

const data = [
  { x: 0, y: 0 },
  { x: 1, y: 0.5 },
  { x: 2, y: 1 },
  { x: 3, y: 3 }, // Added fourth point
];

// Dimensions
const width = 1200;
const height = 600;
const padding = 80;

export default function CarGurusIndexChart() {
  // New scaling to accommodate full data range
  const maxX = 3;
  const maxY = 3;
  
  const scaleX = (x: number) =>
    padding + (x / maxX) * (width - 2 * padding);
  const scaleY = (y: number) =>
    height - padding - (y / maxY) * (height - 2 * padding);

  // Updated path to include all points
  const linePath = `
    M ${scaleX(data[0].x)},${scaleY(data[0].y)}
    L ${scaleX(data[1].x)},${scaleY(data[1].y)}
    L ${scaleX(data[2].x)},${scaleY(data[2].y)}
    L ${scaleX(data[3].x)},${scaleY(data[3].y)}
  `;

  return (
    <div className="w-full flex flex-col items-center py-6">
      <h2 className="font-semibold text-2xl mb-3 text-center text-black">CarGurus Index</h2>

      <div className="overflow-x-auto w-full flex justify-center">
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="bg-transparent"
        >
          {/* Horizontal grid lines - all labeled $277k */}
          {data.map((_, i) => (
            <g key={`hgrid-${i}`}>
              <line
                x1={padding}
                x2={width - padding}
                y1={scaleY(i)}
                y2={scaleY(i)}
                stroke="#c7c7c7"
                strokeWidth={1}
                opacity={0.4}
              />
              <text
                x={padding - 18}
                y={scaleY(i) + 5}
                fontSize={28}
                fill="#575757"
                fontFamily="Inter, sans-serif"
                textAnchor="end"
              >
                $277k
              </text>
            </g>
          ))}

          {/* Vertical grid lines - all labeled Apr 25 */}
          {data.map((_, i) => (
            <g key={`vgrid-${i}`}>
              <line
                y1={padding}
                y2={height - padding}
                x1={scaleX(i)}
                x2={scaleX(i)}
                stroke="#626262"
                strokeWidth={1}
                opacity={0.2}
              />
              <text
                x={scaleX(i)}
                y={height - padding + 38}
                fontSize={28}
                fill="#7a7a7a"
                fontFamily="Inter, sans-serif"
                textAnchor="middle"
              >
                Apr 25
              </text>
            </g>
          ))}

          {/* Line path */}
          <path
            d={linePath}
            fill="none"
            stroke="#8000c8"
            strokeWidth={4}
          />

          {/* Dot at second data point */}
          <circle
            cx={scaleX(data[1].x)}
            cy={scaleY(data[1].y)}
            r={20}
            fill="#8000c8"
            stroke="white"
            strokeWidth={4}
          />
        </svg>
      </div>
    </div>
  );
}