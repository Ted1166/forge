// forge/client/src/components/TokenTracker.tsx

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TokenDataPoint } from "../types";

interface Props {
  data: TokenDataPoint[];
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number; name: string }[];
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-forge-surface border border-forge-border p-3 font-mono text-xs">
      <p className="text-forge-muted mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="text-forge-amber">
          {p.name}: {p.name === "cost" ? `$${p.value.toFixed(4)}` : p.value.toLocaleString()}
        </p>
      ))}
    </div>
  );
};

export default function TokenTracker({ data }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-2xl tracking-wider text-forge-text">
        TOKEN USAGE
      </h2>

      {data.length < 2 ? (
        <div className="border border-forge-border bg-forge-surface flex items-center justify-center h-40">
          <span className="font-mono text-xs text-forge-muted">
            Collecting data...
          </span>
        </div>
      ) : (
        <div className="border border-forge-border bg-forge-surface p-4">
          <p className="font-mono text-xs text-forge-muted uppercase tracking-widest mb-4">
            Tokens per Job
          </p>
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="tokenGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="time"
                tick={{ fill: "#555", fontSize: 10, fontFamily: "JetBrains Mono" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#555", fontSize: 10, fontFamily: "JetBrains Mono" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="tokens"
                stroke="#f59e0b"
                strokeWidth={1.5}
                fill="url(#tokenGrad)"
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>

          <p className="font-mono text-xs text-forge-muted uppercase tracking-widest mt-6 mb-4">
            Cost ($) per Job
          </p>
          <ResponsiveContainer width="100%" height={100}>
            <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#22c55e" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="time"
                tick={{ fill: "#555", fontSize: 10, fontFamily: "JetBrains Mono" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#555", fontSize: 10, fontFamily: "JetBrains Mono" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="cost"
                stroke="#22c55e"
                strokeWidth={1.5}
                fill="url(#costGrad)"
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}