"use client";

import React, { useId } from "react";

type SurfaceTone = "paper" | "ink";

interface PixelDissolveDividerProps {
  from: SurfaceTone;
  to: SurfaceTone;
}

const CELL = 12;
const PATTERN_WIDTH = 16 * CELL; // 192px
const PATTERN_HEIGHT = 5 * CELL; // 60px

const SURFACE_HEX: Record<SurfaceTone, string> = {
  paper: "#F4F4F0",
  ink: "#080B11",
};

const DITHER_MATRIX: ReadonlyArray<ReadonlyArray<0 | 1>> = [
  [0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
  [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0],
  [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0],
  [1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1],
  [1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1],
];

/**
 * Monochrome 12x12px square pixel-dither transition between alternating paper and ink sections.
 */
export function PixelDissolveDivider({ from, to }: PixelDissolveDividerProps) {
  const rawId = useId();
  const patternId = `pixel-dither-${rawId.replace(/:/g, "")}`;
  const fromHex = SURFACE_HEX[from];
  const toHex = SURFACE_HEX[to];

  return (
    <div aria-hidden="true" className="w-full h-[60px] overflow-hidden select-none">
      <svg
        className="block w-full h-[60px]"
        shapeRendering="crispEdges"
        focusable="false"
      >
        <defs>
          <pattern
            id={patternId}
            width={PATTERN_WIDTH}
            height={PATTERN_HEIGHT}
            patternUnits="userSpaceOnUse"
          >
            <rect
              width={PATTERN_WIDTH}
              height={PATTERN_HEIGHT}
              fill={fromHex}
            />
            {DITHER_MATRIX.map((row, rowIdx) =>
              row.map((cell, colIdx) =>
                cell === 1 ? (
                  <rect
                    key={`${rowIdx}-${colIdx}`}
                    x={colIdx * CELL}
                    y={rowIdx * CELL}
                    width={CELL}
                    height={CELL}
                    fill={toHex}
                  />
                ) : null
              )
            )}
          </pattern>
        </defs>
        <rect
          width="100%"
          height={PATTERN_HEIGHT}
          fill={`url(#${patternId})`}
        />
      </svg>
    </div>
  );
}
