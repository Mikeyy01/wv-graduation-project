import { useEffect, useId, useRef, useState } from "react";
import type { CreatorCase } from "./data";

export type CaseSeries = {
  labels: string[];
  views: number[];
  audience: number[];
  partnershipStartIndex: number;
};
// Every point is an illustrative fixture, not collected creator analytics.
export const caseSeries: Record<string, CaseSeries> = {
  "guga-foods": {
    partnershipStartIndex: 0,
    labels: ["Day 0", "Day 18", "Day 36", "Day 54", "Day 72", "Day 90"],
    views: [0, 85000, 230000, 510000, 840000, 1200000],
    audience: [42000, 43500, 47000, 51000, 56000, 60000],
  },
  xiaomanyc: {
    partnershipStartIndex: 0,
    labels: ["Week 0", "Week 2", "Week 4", "Week 6", "Week 9", "Week 12"],
    views: [0, 60000, 185000, 390000, 610000, 860000],
    audience: [30000, 30900, 33000, 35500, 38500, 42000],
  },
  "hercules-candy": {
    partnershipStartIndex: 0,
    labels: ["Week 0", "Week 1", "Week 2", "Week 4", "Week 6", "Week 8"],
    views: [0, 45000, 135000, 270000, 450000, 640000],
    audience: [14000, 14500, 15500, 17300, 19600, 22000],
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
    top = 42,
    bottom = 244;
  const times = series.labels.map((label) => Number(label.split(" ").at(-1)));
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
  const line = values
    .map((v, i) => `${i ? "L" : "M"} ${x(i)} ${y(v)}`)
    .join(" ");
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
        viewBox={`0 0 ${width} 290`}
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
          WildVision started at {series.labels[series.partnershipStartIndex]}.{" "}
          {values
            .map(
              (v, i) =>
                `${series.labels[i]}: ${v.toLocaleString("en-US")} ${units}`,
            )
            .join("; ")}
          . Illustrative prototype data.
        </desc>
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
          d={`${line} L ${x(values.length - 1)} ${bottom} L ${left} ${bottom} Z`}
          className="chart-fill"
        />
        <path d={line} className="chart-line" />
        <g className="chart-partnership-start">
          <line x1={startX} x2={startX} y1={30} y2={bottom} />
          <circle cx={startX} cy={30} r={4} />
          <text x={startX + 9} y={24}>WildVision started</text>
        </g>
        <line x1={x(point)} x2={x(point)} y1={top} y2={bottom} className="chart-hover-guide" />
        {values.map((v, i) => (
          <g key={i}>
            <circle
              cx={x(i)}
              cy={y(v)}
              r={point === i ? 6 : 4}
              className="chart-point"
            />
            {(width > 420 || [0, 3, 5].includes(i)) && (
              <text
                x={x(i)}
                y={bottom + 29}
                textAnchor={
                  i === 0 ? "start" : i === values.length - 1 ? "end" : "middle"
                }
              >
                {series.labels[i]}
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
              {creator.destination} · {creator.period}
            </caption>
            <thead>
              <tr>
                <th scope="col">Period</th>
                <th scope="col">Cumulative views</th>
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
