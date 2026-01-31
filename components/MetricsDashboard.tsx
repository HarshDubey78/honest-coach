"use client";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import Card from "./ui/Card";

interface MetricsData {
  readinessTrend: Array<{ date: string; score: number }>;
  recommendationDist: Array<{ name: string; value: number }>;
  completionRate: number;
  totalWorkouts: number;
  totalCheckIns: number;
  avgReadiness: number;
  negotiationRate: number;
  avgConfidence: number;
  followedAdviceReadiness: number;
  ignoredAdviceReadiness: number;
}

const COLORS = ["#22c55e", "#eab308", "#3b82f6", "#ef4444"];

export default function MetricsDashboard({ data }: { data: MetricsData }) {
  return (
    <div className="space-y-6">
      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Check-ins" value={data.totalCheckIns.toString()} />
        <StatCard label="Workouts" value={data.totalWorkouts.toString()} />
        <StatCard label="Avg Readiness" value={`${data.avgReadiness}`} suffix="/100" />
        <StatCard
          label="Completion Rate"
          value={`${Math.round(data.completionRate)}%`}
        />
      </div>

      {/* Readiness trend */}
      <Card variant="glass" padding="md">
        <h3 className="text-sm font-semibold text-zinc-300 mb-4">
          Readiness Score Trend
        </h3>
        <div className="h-52">
          {data.readinessTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.readinessTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "#71717a", fontSize: 11 }}
                  stroke="#27272a"
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: "#71717a", fontSize: 11 }}
                  stroke="#27272a"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#18181b",
                    border: "1px solid #27272a",
                    borderRadius: "8px",
                    color: "#e4e4e7",
                    fontSize: "12px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ fill: "#10b981", strokeWidth: 0, r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-zinc-500 text-sm">
              No data yet
            </div>
          )}
        </div>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Recommendation Distribution */}
        <Card variant="glass" padding="md">
          <h3 className="text-sm font-semibold text-zinc-300 mb-4">
            Recommendation Distribution
          </h3>
          <div className="h-48">
            {data.recommendationDist.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.recommendationDist}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {data.recommendationDist.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend
                    formatter={(value) => (
                      <span style={{ color: "#a1a1aa", fontSize: "11px" }}>{value}</span>
                    )}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#18181b",
                      border: "1px solid #27272a",
                      borderRadius: "8px",
                      color: "#e4e4e7",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-zinc-500 text-sm">
                No data yet
              </div>
            )}
          </div>
        </Card>

        {/* Outcome Comparison */}
        <Card variant="glass" padding="md">
          <h3 className="text-sm font-semibold text-zinc-300 mb-4">
            Followed vs Ignored Advice
          </h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  {
                    name: "Followed",
                    readiness: data.followedAdviceReadiness || 0,
                  },
                  {
                    name: "Ignored",
                    readiness: data.ignoredAdviceReadiness || 0,
                  },
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#71717a", fontSize: 11 }}
                  stroke="#27272a"
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: "#71717a", fontSize: 11 }}
                  stroke="#27272a"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#18181b",
                    border: "1px solid #27272a",
                    borderRadius: "8px",
                    color: "#e4e4e7",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="readiness"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                  barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-zinc-500 mt-2 text-center">
            Next-day readiness score when following vs ignoring coach advice
          </p>
        </Card>
      </div>

      {/* Additional metrics */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard
          label="Negotiation Rate"
          value={`${Math.round(data.negotiationRate)}%`}
        />
        <StatCard
          label="AI Confidence"
          value={`${Math.round(data.avgConfidence * 100)}%`}
        />
        <StatCard
          label="Decisions Logged"
          value={(data.totalCheckIns * 3).toString()}
        />
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  suffix,
}: {
  label: string;
  value: string;
  suffix?: string;
}) {
  return (
    <Card variant="glass" padding="sm">
      <p className="text-xs text-zinc-500 mb-1">{label}</p>
      <p className="text-xl font-bold text-zinc-100">
        {value}
        {suffix && <span className="text-sm text-zinc-400 font-normal">{suffix}</span>}
      </p>
    </Card>
  );
}
