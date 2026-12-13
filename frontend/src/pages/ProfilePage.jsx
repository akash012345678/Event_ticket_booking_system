import CustomerProfileTab from '../components/customer/CustomerProfileTab';
import Badge from '../components/Badge';
import { useAuth } from '../hooks/useAuth';

const ProfilePage = () => {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Account Profile
          </h1>
          {user?.role && <Badge variant="published">{user.role}</Badge>}
        </div>
        <p className="mt-1 text-sm text-[#929DA7]">
          View your account details, update profile information, or change your password.
        </p>
      </div>

      <CustomerProfileTab />
    </div>
  );
};

export default ProfilePage;
