import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  CartesianGrid,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import StatCard from '../components/StatCard';
import { dashboardApi } from '../services/api';

export default function AnalyticsPage() {
  const [overview, setOverview] = useState(null);
  const [departmentData, setDepartmentData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const categoryColors = ['#244fa3', '#f4c53f', '#5d78b8', '#f87171', '#8ea5d7', '#d9b248', '#f79f72', '#4d67a7'];

  useEffect(() => {
    Promise.all([
      dashboardApi.getOverview(),
      dashboardApi.getDepartmentAnalytics(),
      dashboardApi.getMonthlyAnalytics(),
    ]).then(([overviewRes, departmentRes, monthlyRes]) => {
      setOverview(overviewRes);
      setDepartmentData(departmentRes.map((item) => ({
        department: item._id ?? 'Unassigned',
        total: item.totalComplaints,
        resolved: item.resolved,
        pending: item.pending,
      })));
      setMonthlyData(
        monthlyRes.map((item) => ({
          month: `${item._id.month}/${item._id.year}`,
          count: item.count,
        })),
      );
    });
  }, []);

  const pieData = overview?.complaintsPerCategory?.map((item) => ({
    name: item._id,
    value: item.count,
  })) ?? [];

  const totalCategoryCount = pieData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="page-stack">
      <div className="grid grid-4">
        <StatCard label="Total" value={overview?.totalComplaints ?? '--'} />
        <StatCard label="Resolved" value={overview?.resolved ?? '--'} />
        <StatCard label="Assigned" value={overview?.assigned ?? '--'} />
        <StatCard label="Closed" value={overview?.closed ?? '--'} />
      </div>

      <div className="grid grid-2">
        <div className="panel panel-body" style={{ height: 360 }}>
          <div style={{ marginBottom: 18 }}>
            <h3 style={{ marginBottom: 6 }}>Department Performance</h3>
            <div className="muted">Resolved vs pending workload by department</div>
          </div>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={departmentData} layout="vertical" margin={{ left: 12, right: 12, top: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis type="number" stroke="#90a2b8" allowDecimals={false} />
              <YAxis
                type="category"
                dataKey="department"
                stroke="#90a2b8"
                width={110}
                tickFormatter={(value) => String(value).replace(' Department', '')}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Bar dataKey="resolved" fill="#244fa3" radius={[0, 8, 8, 0]} barSize={16} />
              <Bar dataKey="pending" fill="#f4c53f" radius={[0, 8, 8, 0]} barSize={16} />
            </BarChart>
          </ResponsiveContainer>
          <div className="chart-legend">
            <span className="legend-pill"><i style={{ background: '#244fa3' }} /> Resolved</span>
            <span className="legend-pill"><i style={{ background: '#f4c53f' }} /> Pending</span>
          </div>
        </div>

        <div className="panel panel-body" style={{ height: 360 }}>
          <div style={{ marginBottom: 18 }}>
            <h3 style={{ marginBottom: 6 }}>Complaints by Category</h3>
            <div className="muted">Distribution of complaint types across the system</div>
          </div>
          <div className="analytics-donut-layout">
            <ResponsiveContainer width="52%" height="88%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={68}
                  outerRadius={110}
                  paddingAngle={3}
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth={1}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={entry.name} fill={categoryColors[index % categoryColors.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="analytics-side-list">
              <div className="analytics-total-ring">
                <strong>{totalCategoryCount}</strong>
                <span>Total Categories Count</span>
              </div>
              {pieData.map((item, index) => (
                <div key={item.name} className="analytics-side-item">
                  <span className="analytics-side-label">
                    <i style={{ background: categoryColors[index % categoryColors.length] }} />
                    {item.name}
                  </span>
                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="panel panel-body" style={{ height: 360 }}>
        <div style={{ marginBottom: 18 }}>
          <h3 style={{ marginBottom: 6 }}>Monthly Complaints</h3>
          <div className="muted">Trend of complaint volume over time</div>
        </div>
        <ResponsiveContainer width="100%" height="90%">
          <AreaChart data={monthlyData} margin={{ left: 12, right: 12, top: 8, bottom: 8 }}>
            <defs>
              <linearGradient id="complaintTrend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#244fa3" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#244fa3" stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="month" stroke="#90a2b8" />
            <YAxis stroke="#90a2b8" allowDecimals={false} />
            <Tooltip content={<ChartTooltip />} />
            <Area
              type="monotone"
              dataKey="count"
              stroke="#244fa3"
              strokeWidth={3}
              fill="url(#complaintTrend)"
              activeDot={{ r: 6, fill: '#f4c53f', stroke: '#081938', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip__label">{label}</div>
      {payload.map((item) => (
        <div key={item.dataKey ?? item.name} className="chart-tooltip__row">
          <span className="chart-tooltip__name">
            <i style={{ background: item.color }} />
            {item.name}
          </span>
          <strong>{item.value}</strong>
        </div>
      ))}
    </div>
  );
}
