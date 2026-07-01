import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';

import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../hooks/useAuth';
import { dashboardApi } from '../services/api';
import { formatDate } from '../utils/formatters';

export default function ComplaintDetailsPage() {
  const statusOptions = ['Pending', 'Assigned', 'In Progress', 'Resolved', 'Closed'];
  const { id } = useParams();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [users, setUsers] = useState([]);
  const [notice, setNotice] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('Pending');
  const [selectedDepartmentId, setSelectedDepartmentId] = useState('');
  const [selectedAssigneeId, setSelectedAssigneeId] = useState('');

  const { register, handleSubmit, reset, setValue } = useForm();
  const { register: registerAssign, handleSubmit: handleAssignSubmit, reset: resetAssign } = useForm();
  const {
    register: registerResolveRequest,
    handleSubmit: handleResolveRequestSubmit,
    reset: resetResolveRequest,
  } = useForm();
  const {
    register: registerReview,
    handleSubmit: handleReviewSubmit,
    reset: resetReview,
  } = useForm();

  const load = async () => {
    const [complaintData, departmentData] = await Promise.all([
      dashboardApi.getComplaintById(id),
      dashboardApi.getDepartments(),
    ]);
    setComplaint(complaintData);
    setDepartments(departmentData);
    if (user?.role === 'Admin') {
      const userData = await dashboardApi.getUsers();
      setUsers(userData);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  useEffect(() => {
    if (complaint?.status) {
      setSelectedStatus(complaint.status);
      setValue('message', '');
      setSelectedDepartmentId(complaint.department?._id ?? '');
      setSelectedAssigneeId(complaint.assignedTo?._id ?? '');
    }
  }, [complaint, setValue]);

  const onStatusSubmit = async (values) => {
    await dashboardApi.updateComplaintStatus(id, {
      status: selectedStatus,
      message: values.message,
    });
    setNotice('Complaint status updated successfully.');
    reset();
    load();
  };

  const onAssignSubmit = async (values) => {
    await dashboardApi.reassignComplaint(id, {
      department: selectedDepartmentId || undefined,
      assignedTo: selectedAssigneeId || undefined,
      message: values.message,
    });
    setNotice('Complaint assignment updated successfully.');
    resetAssign();
    load();
  };

  const onResolveRequestSubmit = async (values) => {
    await dashboardApi.requestResolve(id, {
      message: values.message,
    });
    setNotice('Resolution request sent to admin.');
    resetResolveRequest();
    load();
  };

  const onApproveResolve = async (values) => {
    await dashboardApi.approveResolve(id, {
      message: values.message,
    });
    setNotice('Resolution request approved and complaint marked resolved.');
    resetReview();
    load();
  };

  const onRejectResolve = async (values) => {
    await dashboardApi.rejectResolve(id, {
      message: values.message,
    });
    setNotice('Resolution request rejected.');
    resetReview();
    load();
  };

  const quickStatusUpdate = async (status, message) => {
    await dashboardApi.updateComplaintStatus(id, { status, message });
    setNotice(`Complaint marked as ${status}.`);
    load();
  };

  if (!complaint) {
    return <div className="panel panel-body">Loading complaint details...</div>;
  }

  const assignableUsers = users.filter((item) => {
    if (!selectedDepartmentId) return true;
    return item.department?._id === selectedDepartmentId || item.department === selectedDepartmentId;
  });

  const resolutionRequest = complaint.resolutionRequest ?? { status: 'None' };
  const canRequestResolve =
    user?.role !== 'Admin' &&
    !['Resolved', 'Closed'].includes(complaint.status) &&
    resolutionRequest.status !== 'Pending';
  const canReviewResolve = user?.role === 'Admin' && resolutionRequest.status === 'Pending';
  const filteredStatusOptions =
    user?.role === 'Admin'
      ? statusOptions
      : statusOptions.filter((item) => !['Resolved', 'Closed'].includes(item));

  return (
    <div className="page-stack">
      {notice ? <div className="badge success">{notice}</div> : null}

      <div className="split">
        <div className="panel panel-body">
          <h2 style={{ marginTop: 0 }}>{complaint.title}</h2>
          <p>{complaint.description}</p>
          <div className="grid grid-2">
            <div>
              <p className="muted">Status</p>
              <StatusBadge value={complaint.status} />
            </div>
            <div>
              <p className="muted">Priority</p>
              <StatusBadge value={complaint.priority} />
            </div>
            <div>
              <p className="muted">Department</p>
              <div>{complaint.department?.name ?? 'Unassigned'}</div>
            </div>
            <div>
              <p className="muted">Category</p>
              <div>{complaint.category}</div>
            </div>
            <div>
              <p className="muted">Location</p>
              <div>{complaint.location}</div>
            </div>
            <div>
              <p className="muted">Created</p>
              <div>{formatDate(complaint.createdAt)}</div>
            </div>
          </div>

          <h3>Timeline</h3>
          <div className="page-stack">
            {(complaint.updates ?? []).map((item, index) => (
              <div key={`${item.status}-${index}`} className="panel panel-body">
                <strong>{item.status}</strong>
                <p>{item.message}</p>
                <div className="muted">{formatDate(item.createdAt)}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="page-stack">
          {canRequestResolve ? (
            <div className="panel panel-body">
              <h3 style={{ marginTop: 0 }}>Request Resolution</h3>
              <p className="muted">
                Send this complaint to admin for final approval before it is marked resolved.
              </p>
              <form className="form-grid" onSubmit={handleResolveRequestSubmit(onResolveRequestSubmit)}>
                <textarea
                  className="textarea"
                  placeholder="Explain what work has been completed"
                  {...registerResolveRequest('message')}
                />
                <button className="button" type="submit">
                  Send Resolve Request
                </button>
              </form>
            </div>
          ) : null}

          {resolutionRequest.status !== 'None' ? (
            <div className="panel panel-body">
              <h3 style={{ marginTop: 0 }}>Resolution Request</h3>
              <div style={{ marginBottom: 12 }}>
                <StatusBadge value={resolutionRequest.status} />
              </div>
              <div className="page-stack" style={{ gap: 10 }}>
                <div>
                  <div className="muted">Requested By</div>
                  <div>{resolutionRequest.requestedBy?.name ?? 'N/A'}</div>
                </div>
                <div>
                  <div className="muted">Request Note</div>
                  <div>{resolutionRequest.message || 'No message provided.'}</div>
                </div>
                <div>
                  <div className="muted">Requested At</div>
                  <div>{formatDate(resolutionRequest.requestedAt)}</div>
                </div>
                {resolutionRequest.reviewedAt ? (
                  <>
                    <div>
                      <div className="muted">Reviewed By</div>
                      <div>{resolutionRequest.reviewedBy?.name ?? 'Admin'}</div>
                    </div>
                    <div>
                      <div className="muted">Review Note</div>
                      <div>{resolutionRequest.reviewMessage || 'No review note provided.'}</div>
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          ) : null}

          {canReviewResolve ? (
            <div className="panel panel-body">
              <h3 style={{ marginTop: 0 }}>Admin Review</h3>
              <p className="muted">Approve this request to automatically mark the complaint resolved.</p>
              <form className="form-grid" onSubmit={handleReviewSubmit(onApproveResolve)}>
                <textarea
                  className="textarea"
                  placeholder="Approval note"
                  {...registerReview('message')}
                />
                <div className="toolbar">
                  <button className="button" type="submit">
                    Approve Resolve
                  </button>
                  <button
                    className="button secondary"
                    type="button"
                    onClick={handleReviewSubmit(onRejectResolve)}
                  >
                    Reject Request
                  </button>
                </div>
              </form>
            </div>
          ) : null}

          <div className="panel panel-body">
            <h3 style={{ marginTop: 0 }}>Update Status</h3>
            <div className="toolbar">
              {user?.role === 'Admin' ? (
                <>
                  <button
                    className="button"
                    type="button"
                    onClick={() => quickStatusUpdate('Resolved', 'Complaint resolved by admin quick action.')}
                  >
                    Resolve
                  </button>
                  <button
                    className="button secondary"
                    type="button"
                    onClick={() => quickStatusUpdate('Closed', 'Complaint closed by admin quick action.')}
                  >
                    Close
                  </button>
                </>
              ) : null}
            </div>
            <form className="form-grid" onSubmit={handleSubmit(onStatusSubmit)}>
              <div className="status-grid">
                {filteredStatusOptions.map((status) => (
                  <button
                    key={status}
                    className={`status-option ${selectedStatus === status ? 'active' : ''}`}
                    type="button"
                    onClick={() => setSelectedStatus(status)}
                  >
                    <span className="status-option__title">{status}</span>
                    <span className="status-option__hint">
                      {status === 'Pending' && 'Complaint is waiting for handling'}
                      {status === 'Assigned' && 'Complaint has been routed'}
                      {status === 'In Progress' && 'Department is working on it'}
                      {status === 'Resolved' && 'Issue has been fixed'}
                      {status === 'Closed' && 'Case is fully closed'}
                    </span>
                  </button>
                ))}
              </div>
              <textarea className="textarea" placeholder="Message" {...register('message')} />
              <button className="button" type="submit">
                Save Status
              </button>
            </form>
          </div>

                  {user?.role === 'Admin' ? (
            <div className="panel panel-body">
              <h3 style={{ marginTop: 0 }}>Assign or Reassign</h3>
              <form className="form-grid" onSubmit={handleAssignSubmit(onAssignSubmit)}>
                <div>
                  <p className="muted" style={{ marginTop: 0 }}>Department</p>
                  <div className="choice-grid">
                    <button
                      className={`choice-card ${selectedDepartmentId === '' ? 'active' : ''}`}
                      type="button"
                      onClick={() => {
                        setSelectedDepartmentId('');
                        setSelectedAssigneeId('');
                      }}
                    >
                      <span className="choice-card__title">Keep Current Department</span>
                      <span className="choice-card__hint">Do not change routing</span>
                    </button>
                    {departments.map((department) => (
                      <button
                        key={department._id}
                        className={`choice-card ${selectedDepartmentId === department._id ? 'active' : ''}`}
                        type="button"
                        onClick={() => {
                          setSelectedDepartmentId(department._id);
                          setSelectedAssigneeId('');
                        }}
                      >
                        <span className="choice-card__title">{department.name}</span>
                        <span className="choice-card__hint">{department.description}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="muted" style={{ marginTop: 0 }}>Assignee</p>
                  <div className="choice-grid">
                    <button
                      className={`choice-card ${selectedAssigneeId === '' ? 'active' : ''}`}
                      type="button"
                      onClick={() => setSelectedAssigneeId('')}
                    >
                      <span className="choice-card__title">No Assignee</span>
                      <span className="choice-card__hint">Keep complaint unassigned</span>
                    </button>
                    {assignableUsers.map((item) => (
                      <button
                        key={item._id}
                        className={`choice-card ${selectedAssigneeId === item._id ? 'active' : ''}`}
                        type="button"
                        onClick={() => setSelectedAssigneeId(item._id)}
                      >
                        <span className="choice-card__title">{item.name}</span>
                        <span className="choice-card__hint">
                          {item.role}
                          {item.department?.name ? ` • ${item.department.name}` : ''}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
                <textarea className="textarea" placeholder="Assignment note" {...registerAssign('message')} />
                <button className="button" type="submit">
                  Update Assignment
                </button>
              </form>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
