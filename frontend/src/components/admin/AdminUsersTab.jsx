import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Search,
  UserCheck,
  UserX,
  Users,
  X,
} from 'lucide-react';
import Badge from '../Badge';
import Button from '../Button';
import Card from '../Card';
import ConfirmModal from '../ConfirmModal';
import EmptyState from '../EmptyState';
import LoadingSkeleton from '../LoadingSkeleton';
import { useAuth } from '../../hooks/useAuth';
import {
  fetchAdminUserById,
  fetchAdminUsers,
  updateAdminUserStatus,
} from '../../services/adminService';
import { getApiErrorMessage } from '../../utils/authRedirects';
import { formatEventDate } from '../../utils/eventConstants';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const AdminUsersTab = () => {
  const { user: currentAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [selectedUserDetail, setSelectedUserDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [toggleTarget, setToggleTarget] = useState(null);
  const [toggling, setToggling] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: 10,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(roleFilter ? { role: roleFilter } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      };
      const data = await fetchAdminUsers(params);
      setUsers(data.users || []);
      if (data.pagination) setPagination(data.pagination);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load users.'));
    } finally {
      setLoading(false);
    }
  }, [page, search, roleFilter, statusFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleViewDetails = async (userId) => {
    setDetailLoading(true);
    setError('');
    try {
      const data = await fetchAdminUserById(userId);
      setSelectedUserDetail(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load user details.'));
    } finally {
      setDetailLoading(false);
    }
  };

  const handleConfirmToggleStatus = async () => {
    if (!toggleTarget) return;
    setToggling(true);
    setError('');
    setFeedback('');

    const nextActive = !toggleTarget.isActive;
    try {
      const data = await updateAdminUserStatus(toggleTarget._id, nextActive);
      setUsers((prev) =>
        prev.map((u) => (u._id === data.user._id ? data.user : u))
      );
      if (selectedUserDetail?.user?._id === data.user._id) {
        setSelectedUserDetail((prev) =>
          prev ? { ...prev, user: data.user } : prev
        );
      }
      setFeedback(data.message);
      setToggleTarget(null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to update user status.'));
      setToggleTarget(null);
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#929DA7]/15 bg-[#17191C]/80 p-4 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F87]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name or email..."
            className="w-full rounded-lg border border-[#929DA7]/25 bg-[#101113] py-2 pl-9 pr-3 text-sm text-[#F5F3EF] placeholder-[#777F87] focus:border-[#FF4B32] focus:outline-none"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#929DA7]/25 bg-[#101113] px-3 py-2 text-sm text-[#F5F3EF] focus:border-[#FF4B32] focus:outline-none"
        >
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="organizer">Organizer</option>
          <option value="attendee">Attendee</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#929DA7]/25 bg-[#101113] px-3 py-2 text-sm text-[#F5F3EF] focus:border-[#FF4B32] focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {feedback && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{feedback}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-5">
            <LoadingSkeleton rows={6} />
          </div>
        ) : users.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={Users}
              title="No users found"
              description="Try adjusting your search or filter criteria."
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#929DA7]/15 bg-[#101113]/60 text-xs uppercase tracking-wider text-[#929DA7]">
                  <tr>
                    <th className="px-5 py-3 font-medium">User</th>
                    <th className="px-4 py-3 font-medium">Role</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Registered</th>
                    <th className="px-5 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#929DA7]/12">
                  {users.map((u) => {
                    const isSelf = currentAdmin?._id === u._id;
                    return (
                      <tr
                        key={u._id}
                        className="transition-colors hover:bg-white/[0.03]"
                      >
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-[#F5F3EF]">
                            {u.name}
                            {isSelf && (
                              <span className="ml-2 text-[11px] font-normal text-[#FF4B32]">
                                (You)
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-[#929DA7]">{u.email}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant="published">{u.role}</Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant={u.isActive ? 'confirmed' : 'cancelled'}>
                            {u.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#929DA7]">
                          {formatEventDate(u.createdAt)}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleViewDetails(u._id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#929DA7]/25 bg-[#101113] px-2.5 py-1.5 text-xs font-medium text-[#F5F3EF] hover:border-[#FF4B32]/45 hover:text-[#F5F3EF] cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>View</span>
                            </button>
                            <button
                              type="button"
                              disabled={isSelf && u.isActive}
                              onClick={() => setToggleTarget(u)}
                              title={
                                isSelf && u.isActive
                                  ? 'You cannot deactivate your own account'
                                  : undefined
                              }
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
                                u.isActive
                                  ? 'border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                                  : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                              }`}
                            >
                              {u.isActive ? (
                                <>
                                  <UserX className="h-3.5 w-3.5" />
                                  <span>Deactivate</span>
                                </>
                              ) : (
                                <>
                                  <UserCheck className="h-3.5 w-3.5" />
                                  <span>Activate</span>
                                </>
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#929DA7]/15 px-5 py-3.5 text-xs text-[#929DA7]">
              <span>
                Showing page {pagination.page} of {pagination.totalPages} (
                {formatNumber(pagination.total)} users)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!pagination.hasPrevPage}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      {/* User Detail Modal */}
      {(selectedUserDetail || detailLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <Card className="relative w-full max-w-lg p-6">
            <button
              type="button"
              onClick={() => setSelectedUserDetail(null)}
              className="absolute right-4 top-4 rounded-lg p-1 text-[#929DA7] hover:bg-white/[0.06] hover:text-[#F5F3EF] cursor-pointer"
              aria-label="Close details"
            >
              <X className="h-5 w-5" />
            </button>

            {detailLoading ? (
              <LoadingSkeleton rows={4} />
            ) : (
              selectedUserDetail && (
                <div className="space-y-5">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#F5F3EF]">
                      {selectedUserDetail.user.name}
                    </h3>
                    <p className="text-sm text-[#929DA7]">
                      {selectedUserDetail.user.email}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <Badge variant="published">
                        {selectedUserDetail.user.role}
                      </Badge>
                      <Badge
                        variant={
                          selectedUserDetail.user.isActive
                            ? 'confirmed'
                            : 'cancelled'
                        }
                      >
                        {selectedUserDetail.user.isActive
                          ? 'Active'
                          : 'Inactive'}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl border border-[#929DA7]/15 bg-[#101113] p-3">
                      <p className="text-xs text-[#929DA7]">Organization</p>
                      <p className="mt-1 font-medium text-[#F5F3EF]">
                        {selectedUserDetail.user.organization || '—'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#929DA7]/15 bg-[#101113] p-3">
                      <p className="text-xs text-[#929DA7]">Registered</p>
                      <p className="mt-1 font-medium text-[#F5F3EF]">
                        {formatEventDate(selectedUserDetail.user.createdAt)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#929DA7]/15 bg-[#101113] p-3">
                      <p className="text-xs text-[#929DA7]">Events Created</p>
                      <p className="mt-1 font-medium text-[#F5F3EF]">
                        {formatNumber(selectedUserDetail.stats.eventsCreated)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#929DA7]/15 bg-[#101113] p-3">
                      <p className="text-xs text-[#929DA7]">Bookings Made</p>
                      <p className="mt-1 font-medium text-[#F5F3EF]">
                        {formatNumber(selectedUserDetail.stats.totalBookings)} (
                        {formatNumber(
                          selectedUserDetail.stats.confirmedBookings
                        )}{' '}
                        confirmed)
                      </p>
                    </div>
                    <div className="col-span-2 rounded-xl border border-[#929DA7]/15 bg-[#101113] p-3">
                      <p className="text-xs text-[#929DA7]">
                        Total Confirmed Spend
                      </p>
                      <p className="mt-1 font-display text-lg font-bold text-[#F5F3EF]">
                        {formatCurrency(selectedUserDetail.stats.totalSpent)}
                      </p>
                    </div>
                  </div>
                </div>
              )
            )}
          </Card>
        </div>
      )}

      <ConfirmModal
        open={Boolean(toggleTarget)}
        title={
          toggleTarget?.isActive ? 'Deactivate Account' : 'Activate Account'
        }
        message={
          toggleTarget
            ? toggleTarget.isActive
              ? `Deactivate "${toggleTarget.name}" (${toggleTarget.email})? They will not be able to sign in until reactivated.`
              : `Activate "${toggleTarget.name}" (${toggleTarget.email}) so they can sign in again?`
            : ''
        }
        confirmLabel={toggleTarget?.isActive ? 'Deactivate' : 'Activate'}
        loading={toggling}
        onConfirm={handleConfirmToggleStatus}
        onCancel={() => setToggleTarget(null)}
      />
    </div>
  );
};

export default AdminUsersTab;
