import { useEffect, useState } from 'react';

import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import { dashboardApi } from '../services/api';
import { formatDate } from '../utils/formatters';

export default function FeedbackPage() {
  const [feedback, setFeedback] = useState([]);

  useEffect(() => {
    dashboardApi.getFeedback().then(setFeedback);
  }, []);

  return (
    <div className="page-stack">
      <DataTable
        columns={[
          {
            key: 'complaint',
            label: 'Complaint',
            render: (row) => row.complaintId?.title ?? 'Complaint',
          },
          {
            key: 'user',
            label: 'User',
            render: (row) => row.userId?.name ?? 'Unknown',
          },
          { key: 'rating', label: 'Rating' },
          {
            key: 'sentiment',
            label: 'Sentiment',
            render: (row) => <StatusBadge value={row.sentiment} />,
          },
          { key: 'comment', label: 'Comment' },
          {
            key: 'createdAt',
            label: 'Submitted',
            render: (row) => formatDate(row.createdAt),
          },
        ]}
        rows={feedback}
      />
    </div>
  );
}
