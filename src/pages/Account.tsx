import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { User, Package, Settings } from 'lucide-react';
import { AccountSkeleton } from '../components/SkeletonLoader';

export function Account() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadProfile();
  }, [user, navigate]);

  const loadProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    setProfile(data);
    setLoading(false);
  };

  if (loading) {
    return <AccountSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">My Account</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-yellow-500 rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{profile?.full_name || 'User'}</h2>
                <p className="text-gray-600 text-sm">{user?.email}</p>
              </div>
            </div>

            {isAdmin && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-blue-800 text-sm font-semibold">Admin Account</p>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-sm text-gray-500">Member since</p>
              <p className="font-semibold">{new Date(profile?.created_at).toLocaleDateString()}</p>
            </div>
          </div>

          <Link
            to="/account/orders"
            className="bg-white rounded-2xl shadow-sm p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">My Orders</h3>
            <p className="text-gray-600">View your order history and track shipments</p>
          </Link>

          <div className="bg-white rounded-2xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Settings className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Settings</h3>
            <p className="text-gray-600">Manage your account preferences</p>
          </div>
        </div>

        {isAdmin && (
          <div className="mt-8">
            <Link
              to="/admin"
              className="block bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-shadow"
            >
              <h3 className="text-2xl font-bold mb-2">Admin Dashboard</h3>
              <p className="text-blue-100">Manage products, orders, and store settings</p>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
