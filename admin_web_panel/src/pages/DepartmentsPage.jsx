import { useEffect, useState } from 'react';

import DataTable from '../components/DataTable';
import { dashboardApi } from '../services/api';

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    dashboardApi.getDepartments().then(setDepartments);
  }, []);

  return (
    <div className="page-stack">
      <DataTable
        columns={[
          { key: 'name', label: 'Department' },
          { key: 'description', label: 'Description' },
          {
            key: 'hodId',
            label: 'HOD',
            render: (row) => row.hodId?.name ?? 'Not assigned',
          },
        ]}
        rows={departments}
      />
    </div>
  );
}
