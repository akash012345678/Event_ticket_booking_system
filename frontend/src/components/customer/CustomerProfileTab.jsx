import { useState } from 'react';
import { AlertCircle, CheckCircle2, Lock, User } from 'lucide-react';
import Badge from '../Badge';
import Button from '../Button';
import Card from '../Card';
import { useAuth } from '../../hooks/useAuth';
import { changePassword, updateProfile } from '../../services/authService';
import { getApiErrorMessage } from '../../utils/authRedirects';

const CustomerProfileTab = () => {
  const { user, refreshUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [organization, setOrganization] = useState(user?.organization || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwError, setPwError] = useState('');

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');

    if (name.trim().length < 2) {
      setProfileError('Name must be at least 2 characters long.');
      return;
    }

    setProfileSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        organization: organization.trim(),
      });
      await refreshUser();
      setProfileSuccess('Profile updated successfully.');
    } catch (err) {
      setProfileError(getApiErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwSuccess('');
    setPwError('');

    if (!currentPassword) {
      setPwError('Current password is required.');
      return;
    }
    if (newPassword.length < 8) {
      setPwError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('New password and confirmation do not match.');
      return;
    }

    setPwSaving(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPwSuccess('Password updated successfully.');
    } catch (err) {
      setPwError(getApiErrorMessage(err, 'Failed to update password.'));
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card className="p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FF4B32]/30 bg-[#FF4B32]/10 text-[#FF4B32]">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#101113]">
                Profile Information
              </h2>
              <p className="text-xs text-[#777777]">
                Manage your account display details
              </p>
            </div>
          </div>
          <Badge variant={user?.isActive !== false ? 'confirmed' : 'cancelled'}>
            {user?.isActive !== false ? 'Active' : 'Inactive'}
          </Badge>
        </div>

        {profileSuccess && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{profileSuccess}</span>
          </div>
        )}
        {profileError && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{profileError}</span>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label
              htmlFor="profile-email"
              className="block text-xs font-medium text-[#777777]"
            >
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              value={user?.email || ''}
              disabled
              className="mt-1.5 w-full rounded-lg border border-[#DADADA] bg-[#F3F3F1] px-3.5 py-2.5 text-sm text-[#777777] cursor-not-allowed"
            />
          </div>

          <div>
            <label
              htmlFor="profile-name"
              className="block text-xs font-medium text-[#777777]"
            >
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#DADADA] bg-[#F3F3F1] px-3.5 py-2.5 text-sm text-[#101113] focus:border-[#FF4B32] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-org"
              className="block text-xs font-medium text-[#777777]"
            >
              Organization (Optional)
            </label>
            <input
              id="profile-org"
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="Your company or group"
              className="mt-1.5 w-full rounded-lg border border-[#DADADA] bg-[#F3F3F1] px-3.5 py-2.5 text-sm text-[#101113] placeholder-[#777777] focus:border-[#FF4B32] focus:outline-none"
            />
          </div>

          <Button type="submit" disabled={profileSaving}>
            {profileSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </Card>

      <Card className="p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FF4B32]/30 bg-[#FF4B32]/10 text-[#FF4B32]">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-[#101113]">
              Change Password
            </h2>
            <p className="text-xs text-[#777777]">
              Use a strong password with at least 8 characters
            </p>
          </div>
        </div>

        {pwSuccess && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{pwSuccess}</span>
          </div>
        )}
        {pwError && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{pwError}</span>
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label
              htmlFor="current-password"
              className="block text-xs font-medium text-[#777777]"
            >
              Current Password
            </label>
            <input
              id="current-password"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#DADADA] bg-[#F3F3F1] px-3.5 py-2.5 text-sm text-[#101113] focus:border-[#FF4B32] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="new-password"
              className="block text-xs font-medium text-[#777777]"
            >
              New Password
            </label>
            <input
              id="new-password"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#DADADA] bg-[#F3F3F1] px-3.5 py-2.5 text-sm text-[#101113] focus:border-[#FF4B32] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="block text-xs font-medium text-[#777777]"
            >
              Confirm New Password
            </label>
            <input
              id="confirm-password"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#DADADA] bg-[#F3F3F1] px-3.5 py-2.5 text-sm text-[#101113] focus:border-[#FF4B32] focus:outline-none"
            />
          </div>

          <Button type="submit" variant="secondary" disabled={pwSaving}>
            {pwSaving ? 'Updating...' : 'Update Password'}
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default CustomerProfileTab;
