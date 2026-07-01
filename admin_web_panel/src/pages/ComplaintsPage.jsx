import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../hooks/useAuth';
import { dashboardApi } from '../services/api';
import { formatDate } from '../utils/formatters';

export default function ComplaintsPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [query, setQuery] = useState('');

  const loadComplaints = async () => {
    const data = await dashboardApi.getComplaints();
    setComplaints(data);
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const quickStatusUpdate = async (id, status) => {
    await dashboardApi.updateComplaintStatus(id, {
      status,
      message: `Complaint marked as ${status} from complaints list.`,
    });
    await loadComplaints();
  };

  const quickRequestResolve = async (id) => {
    await dashboardApi.requestResolve(id, {
      message: 'Resolution request sent from complaints list.',
    });
    await loadComplaints();
  };

  const quickApproveResolve = async (id) => {
    await dashboardApi.approveResolve(id, {
      message: 'Resolution request approved from complaints list.',
    });
    await loadComplaints();
  };

  const quickRejectResolve = async (id) => {
    await dashboardApi.rejectResolve(id, {
      message: 'Resolution request rejected from complaints list.',
    });
    await loadComplaints();
  };

  const filtered = useMemo(() => {
    const lower = query.toLowerCase();
    return complaints.filter((item) => {
      return (
        item.title?.toLowerCase().includes(lower) ||
        item.category?.toLowerCase().includes(lower) ||
        item.status?.toLowerCase().includes(lower)
      );
    });
  }, [complaints, query]);

  return (
    <div className="page-stack">
      <div className="toolbar">
        <input
          className="input"
          style={{ maxWidth: 320 }}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search complaints"
        />
      </div>
      <DataTable
        columns={[
          { key: 'title', label: 'Title' },
          {
            key: 'department',
            label: 'Department',
            render: (row) => row.department?.name ?? 'Unassigned',
          },
          { key: 'category', label: 'Category' },
          {
            key: 'priority',
            label: 'Priority',
            render: (row) => <StatusBadge value={row.priority} />,
          },
          {
            key: 'status',
            label: 'Status',
            render: (row) => (
              <div style={{ display: 'grid', gap: 8 }}>
                <StatusBadge value={row.status} />
                {row.resolutionRequest?.status && row.resolutionRequest.status !== 'None' ? (
                  <StatusBadge value={`Resolve ${row.resolutionRequest.status}`} />
                ) : null}
              </div>
            ),
          },
          {
            key: 'createdAt',
            label: 'Created',
            render: (row) => formatDate(row.createdAt),
          },
          {
            key: 'view',
            label: 'Actions',
            render: (row) => (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Link to={`/complaints/${row._id}`}>Details</Link>
                {user?.role === 'Admin' && row.resolutionRequest?.status === 'Pending' ? (
                  <>
                    <button
                      className="button"
                      style={{ padding: '8px 12px', borderRadius: 12 }}
                      type="button"
                      onClick={() => quickApproveResolve(row._id)}
                    >
                      Approve Resolve
                    </button>
                    <button
                      className="button secondary"
                      style={{ padding: '8px 12px', borderRadius: 12 }}
                      type="button"
                      onClick={() => quickRejectResolve(row._id)}
                    >
                      Reject
                    </button>
                  </>
                ) : null}
                {user?.role !== 'Admin' &&
                row.status !== 'Resolved' &&
                row.status !== 'Closed' &&
                row.resolutionRequest?.status !== 'Pending' ? (
                  <button
                    className="button"
                    style={{ padding: '8px 12px', borderRadius: 12 }}
                    type="button"
                    onClick={() => quickRequestResolve(row._id)}
                  >
                    Request Resolve
                  </button>
                ) : null}
                {user?.role === 'Admin' && row.status !== 'Resolved' && row.status !== 'Closed' ? (
                  <button
                    className="button"
                    style={{ padding: '8px 12px', borderRadius: 12 }}
                    type="button"
                    onClick={() => quickStatusUpdate(row._id, 'Resolved')}
                  >
                    Resolve
                  </button>
                ) : null}
                {user?.role === 'Admin' && row.status !== 'Closed' ? (
                  <button
                    className="button secondary"
                    style={{ padding: '8px 12px', borderRadius: 12 }}
                    type="button"
                    onClick={() => quickStatusUpdate(row._id, 'Closed')}
                  >
                    Close
                  </button>
                ) : null}
              </div>
            ),
          },
        ]}
        rows={filtered}
      />
    </div>
  );
}
