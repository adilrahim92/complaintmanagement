import { useEffect, useState } from 'react';

import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import { dashboardApi } from '../services/api';

export default function UsersPage() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    dashboardApi.getUsers().then(setUsers);
  }, []);

  return (
    <div className="page-stack">
      <DataTable
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'email', label: 'Email' },
          { key: 'role', label: 'Role' },
          {
            key: 'department',
            label: 'Department',
            render: (row) => row.department?.name ?? 'N/A',
          },
          {
            key: 'isActive',
            label: 'Status',
            render: (row) => <StatusBadge value={row.isActive ? 'Active' : 'Inactive'} />,
          },
        ]}
        rows={users}
      />
    </div>
  );
}
