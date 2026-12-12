import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatINR } from "../utils/formatters";

export interface PriceChartPoint {
  label: string;
  close: number;
  high?: number;
  low?: number;
}

interface PriceChartProps {
  data: PriceChartPoint[];
  trendDirection: "up" | "down" | "neutral";
  chartKey?: string;
  emptyMessage?: string;
}

interface TooltipPayloadItem {
  value?: number;
  payload?: PriceChartPoint;
}

function CustomPriceTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  const closeVal = payload[0]?.value;

  return (
    <div className="bg-[#042E43] text-white rounded-[14px] px-3.5 py-2.5 text-xs shadow-xl border border-[#A3E635]/35">
      <div className="text-sky-200 text-[11px] font-medium mb-0.5">{label}</div>
      <div className="tabular-num text-sm font-extrabold text-[#A3E635]">
        {formatINR(closeVal)}
      </div>
      {point?.high !== undefined && point?.low !== undefined && (
        <div className="tabular-num text-[11px] text-sky-100 mt-1 flex items-center gap-2">
          <span>H: {formatINR(point.high)}</span>
          <span className="text-sky-400">•</span>
          <span>L: {formatINR(point.low)}</span>
        </div>
      )}
    </div>
  );
}

interface EndpointDotProps {
  cx?: number;
  cy?: number;
  index?: number;
  total: number;
  color: string;
}

function LiveEndpointDot({ cx, cy, index, total, color }: EndpointDotProps) {
  if (cx === undefined || cy === undefined || index !== total - 1) {
    return null;
  }
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={9}
        fill="#A3E635"
        fillOpacity={0.38}
        className="sd-live-ring"
      />
      <circle
        cx={cx}
        cy={cy}
        r={4.5}
        fill={color}
        stroke="#A3E635"
        strokeWidth={2}
      />
    </g>
  );
}

export default function PriceChart({
  data,
  trendDirection,
  chartKey = "price-chart",
  emptyMessage = "No price bars loaded yet. Click Sync Live to fetch NSE history.",
}: PriceChartProps) {
  const strokeColor =
    trendDirection === "up"
      ? "#65A30D"
      : trendDirection === "down"
      ? "#BE123C"
      : "#0284C7";

  const gradientId =
    trendDirection === "up"
      ? "sdLimePriceGradientUp"
      : trendDirection === "down"
      ? "sdLimePriceGradientDown"
      : "sdLimePriceGradientNeutral";

  return (
    <div className="rounded-[18px] bg-white/75 border border-white/95 p-3 sm:p-4 overflow-x-auto relative shadow-sm">
      <div className="sd-flow-bar h-1 w-full rounded-full mb-2.5" aria-hidden="true" />
      <div className="min-w-[300px] w-full h-[296px]">
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center text-sm text-[var(--text-muted)] text-center px-4">
            {emptyMessage}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              key={chartKey}
              data={data}
              margin={{ top: 12, right: 16, left: 4, bottom: 0 }}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity={0.28} />
                  <stop offset="75%" stopColor={strokeColor} stopOpacity={0.05} />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                stroke="#DCE8F2"
                strokeDasharray="4 4"
              />
              <XAxis
                dataKey="label"
                stroke="#5D778B"
                fontSize={11}
                fontWeight={600}
                tickLine={false}
                axisLine={false}
                dy={6}
              />
              <YAxis
                stroke="#5D778B"
                fontSize={11}
                fontWeight={600}
                tickLine={false}
                axisLine={false}
                domain={["auto", "auto"]}
                width={78}
                tickFormatter={(v: number) => formatINR(v, 0)}
              />
              <Tooltip
                cursor={{ stroke: "#042E43", strokeWidth: 1.5, strokeDasharray: "4 4" }}
                content={<CustomPriceTooltip />}
              />
              <Area
                type="monotone"
                dataKey="close"
                stroke={strokeColor}
                strokeWidth={2.75}
                fill={`url(#${gradientId})`}
                dot={(dotProps) => (
                  <LiveEndpointDot
                    key={`ep-${dotProps.index}`}
                    cx={dotProps.cx}
                    cy={dotProps.cy}
                    index={dotProps.index}
                    total={data.length}
                    color={strokeColor}
                  />
                )}
                activeDot={{
                  r: 5.5,
                  fill: "#A3E635",
                  stroke: "#042E43",
                  strokeWidth: 2,
                }}
                isAnimationActive={true}
                animationDuration={900}
                animationEasing="ease-out"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
