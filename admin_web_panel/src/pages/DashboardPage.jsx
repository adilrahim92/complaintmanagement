import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import DataTable from '../components/DataTable';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { dashboardApi } from '../services/api';
import { formatDate } from '../utils/formatters';
import heroImage from '../assets/campuscare-admin-hero.png';

export default function DashboardPage() {
  const [overview, setOverview] = useState(null);
  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    Promise.all([dashboardApi.getOverview(), dashboardApi.getComplaints()]).then(([overviewData, complaintData]) => {
      setOverview(overviewData);
      setComplaints(complaintData.slice(0, 6));
    });
  }, []);

  return (
    <div className="page-stack">
      <section className="dashboard-hero panel">
        <div className="dashboard-hero__copy panel-body">
          <div className="hero-kicker">Campus command view</div>
          <h2>Stay ahead of complaint flow, approvals, and department response time</h2>
          <p className="muted">
            This overview surfaces the most important operational signals first, so admins and HODs can act faster.
          </p>
          <div className="hero-pill-row">
            <span className="hero-pill">Assignments</span>
            <span className="hero-pill">Resolve approvals</span>
            <span className="hero-pill">Analytics</span>
          </div>
        </div>
        <div className="dashboard-hero__art">
          <img src={heroImage} alt="CampusCare dashboard artwork" />
        </div>
      </section>

      <div className="grid grid-4">
        <StatCard label="Total Complaints" value={overview?.totalComplaints ?? '--'} hint="All complaints tracked" />
        <StatCard label="Pending" value={overview?.pending ?? '--'} hint="Awaiting action" />
        <StatCard label="In Progress" value={overview?.inProgress ?? '--'} hint="Departments are working" />
        <StatCard label="Avg Resolution (hrs)" value={overview?.averageResolutionHours ?? '--'} hint="Speed indicator" />
      </div>

      <DataTable
        columns={[
          { key: 'title', label: 'Complaint' },
          {
            key: 'department',
            label: 'Department',
            render: (row) => row.department?.name ?? 'Unassigned',
          },
          {
            key: 'priority',
            label: 'Priority',
            render: (row) => <StatusBadge value={row.priority} />,
          },
          {
            key: 'status',
            label: 'Status',
            render: (row) => <StatusBadge value={row.status} />,
          },
          {
            key: 'createdAt',
            label: 'Created',
            render: (row) => formatDate(row.createdAt),
          },
          {
            key: 'view',
            label: 'Open',
            render: (row) => <Link to={`/complaints/${row._id}`}>View</Link>,
          },
        ]}
        rows={complaints}
        emptyMessage="No recent complaints available."
      />
    </div>
  );
}
