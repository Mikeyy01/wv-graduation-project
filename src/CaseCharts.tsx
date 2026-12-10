import { useEffect, useId, useRef, useState } from "react";
import type { CreatorCase } from "./data";
import { WOLF_STROKES } from "./WolfMark";

export type CaseSeries = {
  labels: string[];
  days: number[];
  views: number[];
  audience: number[];
  partnershipStartIndex: number;
};
// Every point is an illustrative fixture, not collected creator analytics.
// Views accumulate across the full timeline, including the small before-period
// baseline. Case-study totals report the increase from Day 0 to Day 90.
const timeline = {
  partnershipStartIndex: 2,
  days: [-30, -15, 0, 18, 36, 54, 72, 90],
  labels: ["30 days before", "15 days before", "Day 0", "Day 18", "Day 36", "Day 54", "Day 72", "Day 90"],
};
export const caseSeries: Record<string, CaseSeries> = {
  "guga-foods": {
    ...timeline,
    views: [500, 3500, 10000, 95000, 240000, 520000, 850000, 1210000],
    audience: [41700, 41850, 42000, 48000, 68000, 101000, 143000, 180000],
  },
  xiaomanyc: {
    ...timeline,
    views: [800, 3200, 7500, 67500, 192500, 397500, 617500, 867500],
    audience: [29800, 29900, 30000, 30900, 33000, 35500, 38500, 42000],
  },
  "hercules-candy": {
    ...timeline,
    views: [500, 1500, 5000, 50000, 140000, 275000, 455000, 645000],
    audience: [13800, 13900, 14000, 14500, 15500, 17300, 19600, 22000],
  },
};
const short = (n: number) =>
  new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);

function OutcomeChart({
  series,
  kind,
  platform,
}: {
  series: CaseSeries;
  kind: "views" | "audience";
  platform: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(550);
  const [point, setPoint] = useState(series.labels.length - 1);
  const id = useId();
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.max(240, entry.contentRect.width)),
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  const values = series[kind];
  const max =
    Math.ceil(Math.max(...values) / (kind === "views" ? 200000 : 10000)) *
    (kind === "views" ? 200000 : 10000);
  const left = 49,
    right = 18,
    top = 92,
    bottom = 270;
  const times = series.days;
  const x = (i: number) =>
    left +
    ((times[i] - times[0]) / (times.at(-1)! - times[0])) *
      (width - left - right);
  const y = (v: number) => bottom - (v / max) * (bottom - top);
  const title = kind === "views" ? "Views over time" : "Audience over time";
  const units =
    kind === "views"
      ? "cumulative video views"
      : platform === "Snapchat"
        ? "subscribers"
        : "followers";
  const start = series.partnershipStartIndex;
  const last = values.length - 1;
  const path = (from: number, to: number) => values
    .slice(from, to + 1)
    .map((v, i) => `${i ? "L" : "M"} ${x(from + i)} ${y(v)}`)
    .join(" ");
  const line = path(start, last);
  const startX = x(series.partnershipStartIndex);
  function inspect(clientX: number, element: SVGSVGElement) {
    const bounds = element.getBoundingClientRect();
    const cursor = (clientX - bounds.left) / bounds.width * width;
    setPoint(values.reduce((best, _, i) => Math.abs(x(i) - cursor) < Math.abs(x(best) - cursor) ? i : best, 0));
  }
  return (
    <figure className="outcome-chart" ref={ref}>
      <figcaption id={`${id}-title`}>
        <h3>{title}</h3>
        <span>
          {platform} · {units}
        </span>
      </figcaption>
      <div className="chart-current" aria-live="polite">
        <strong>{short(values[point])}</strong>
        <span>{series.labels[point]}</span>
      </div>
      <svg
        viewBox={`0 0 ${width} 316`}
        width="100%"
        role="slider"
        tabIndex={0}
        aria-valuemin={0}
        aria-valuemax={values.length - 1}
        aria-valuenow={point}
        aria-valuetext={`${series.labels[point]}${point === series.partnershipStartIndex ? ", WildVision started" : ""}: ${values[point].toLocaleString("en-US")} ${units}`}
        onPointerMove={e => inspect(e.clientX, e.currentTarget)}
        onPointerDown={e => inspect(e.clientX, e.currentTarget)}
        onKeyDown={e => {
          if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) return;
          e.preventDefault();
          setPoint(i => e.key === "Home" ? 0 : e.key === "End" ? values.length - 1 : Math.max(0, Math.min(values.length - 1, i + (["ArrowRight", "ArrowUp"].includes(e.key) ? 1 : -1))));
        }}
        aria-labelledby={`${id}-title ${id}-desc`}
      >
        <desc id={`${id}-desc`}>
          Thirty days before the partnership and the first ninety days with WildVision. The highlighted period starts at Day 0.{" "}
          {values
            .map(
              (v, i) =>
                `${series.labels[i]}: ${v.toLocaleString("en-US")} ${units}`,
            )
            .join("; ")}
          . Illustrative prototype data.
        </desc>
        <rect className="chart-partnership-window" x={startX} y={top} width={x(last) - startX} height={bottom - top} />
        <g className="chart-period-labels" aria-hidden="true">
          <text x={(left + startX) / 2} y={31} textAnchor="middle">Before</text>
          <rect x={startX} y={10} width={x(last) - startX} height={34} rx={8} />
          <text className="chart-period-label" x={(startX + x(last)) / 2} y={32} textAnchor="middle">First 90 days</text>
        </g>
        {[0, 1, 2, 3].map((i) => {
          const value = (max * i) / 3;
          return (
            <g key={i}>
              <line
                x1={left}
                x2={width - right}
                y1={y(value)}
                y2={y(value)}
                className="chart-grid"
              />
              <text x={left - 10} y={y(value) + 5} textAnchor="end">
                {short(value)}
              </text>
            </g>
          );
        })}
        <path
          d={`${line} L ${x(last)} ${bottom} L ${startX} ${bottom} Z`}
          className="chart-fill"
        />
        <path d={path(0, start)} className="chart-before-line" />
        <path d={line} className="chart-line" />
        <line x1={x(point)} x2={x(point)} y1={top} y2={bottom} className="chart-hover-guide" />
        <g className="chart-partnership-start">
          <line x1={startX} x2={startX} y1={85} y2={bottom} />
          <path className="chart-start-pin" d={`M ${startX - 5} 82 L ${startX} 91 L ${startX + 5} 82 Z`} />
          <circle className="chart-logo-disc" cx={startX} cy={68} r={18} />
          <g transform={`translate(${startX - 12}, 56) scale(.129) translate(-34, -34)`} className="chart-start-logo" aria-hidden="true">
            {WOLF_STROKES.map(d => <path key={d} d={d} />)}
          </g>
          <text x={startX + 26} y={73}>WildVision started</text>
          <circle className="chart-start-ring" cx={startX} cy={y(values[start])} r={8} />
        </g>
        {values.map((v, i) => (
          <g key={i}>
            <circle
              cx={x(i)}
              cy={y(v)}
              r={point === i ? 6 : 4}
              className={`chart-point${i < start ? " chart-point--before" : ""}`}
            />
            {([0, start, last].includes(i) || (width > 420 && i === 5)) && (
              <text
                x={x(i)}
                y={bottom + 29}
                textAnchor={
                  i === 0 ? (width <= 420 ? "end" : "start") : i === values.length - 1 ? "end" : "middle"
                }
              >
                {i === 0 ? "−30d" : series.labels[i]}
              </text>
            )}
          </g>
        ))}
      </svg>
    </figure>
  );
}
export function CaseCharts({ creator }: { creator: CreatorCase }) {
  const series = caseSeries[creator.slug];
  return (
    <div className="case-chart-section">
      <div className="case-chart-grid">
        <OutcomeChart
          series={series}
          kind="views"
          platform={creator.destination}
        />
        <OutcomeChart
          series={series}
          kind="audience"
          platform={creator.destination}
        />
      </div>
      <details className="chart-data">
        <summary>View the chart data</summary>
        <div className="chart-table-wrap">
          <table>
            <caption>
              {creator.destination} · 30 days before and 90 days after starting
            </caption>
            <thead>
              <tr>
                <th scope="col">Period</th>
                <th scope="col">Cumulative video views</th>
                <th scope="col">
                  {creator.destination === "Snapchat"
                    ? "Subscribers"
                    : "Followers"}
                </th>
              </tr>
            </thead>
            <tbody>
              {series.labels.map((label, i) => (
                <tr key={label}>
                  <th scope="row">{label}{i === series.partnershipStartIndex && <span className="chart-start-note">WildVision started</span>}</th>
                  <td>{series.views[i].toLocaleString("en-US")}</td>
                  <td>{series.audience[i].toLocaleString("en-US")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
