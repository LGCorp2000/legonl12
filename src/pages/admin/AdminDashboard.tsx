import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Package, ShoppingBag, DollarSign, Users, RefreshCw, AlertCircle, CreditCard, Loader, MessageSquare, Star } from 'lucide-react';

interface StatusStats {
  count: number;
  total: number;
}

export function AdminDashboard() {
  const { isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
  });
  const [activeOrderStats, setActiveOrderStats] = useState<{
    pending_payment: StatusStats;
    incomplete: StatusStats;
    processing: StatusStats;
  }>({
    pending_payment: { count: 0, total: 0 },
    incomplete: { count: 0, total: 0 },
    processing: { count: 0, total: 0 },
  });
  const [updatingPrices, setUpdatingPrices] = useState(false);
  const [updateProgress, setUpdateProgress] = useState<string>('');
  const [updateStats, setUpdateStats] = useState<{
    current: number;
    total: number;
    updated: number;
    inserted: number;
    errors: number;
  } | null>(null);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      navigate('/');
    }
  }, [isAdmin, authLoading, navigate]);

  useEffect(() => {
    if (isAdmin) loadStats();
  }, [isAdmin]);

  const loadStats = async () => {
    const [productsRes, ordersRes, revenueRes, pendingRes] = await Promise.all([
      supabase.from('products').select('id', { count: 'exact', head: true }),
      supabase.from('orders').select('id', { count: 'exact', head: true }),
      supabase.from('orders').select('total_amount'),
      supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    ]);

    const revenue = (revenueRes.data || []).reduce((sum, order) => sum + order.total_amount, 0);

    setStats({
      totalProducts: productsRes.count || 0,
      totalOrders: ordersRes.count || 0,
      totalRevenue: revenue,
      pendingOrders: pendingRes.count || 0,
    });

    const [pendingPaymentRes, incompleteRes, processingRes] = await Promise.all([
      supabase.from('orders').select('total_amount').eq('status', 'pending_payment'),
      supabase.from('orders').select('total_amount').eq('status', 'incomplete'),
      supabase.from('orders').select('total_amount').eq('status', 'processing'),
    ]);

    const calcStats = (data: { total_amount: number }[] | null): StatusStats => ({
      count: data?.length || 0,
      total: (data || []).reduce((sum, o) => sum + (o.total_amount || 0), 0),
    });

    setActiveOrderStats({
      pending_payment: calcStats(pendingPaymentRes.data),
      incomplete: calcStats(incompleteRes.data),
      processing: calcStats(processingRes.data),
    });
  };

  const handleFixPlaceholderPrices = async () => {
    if (!confirm('This will search for real prices for all products currently priced at €29.99. This may take 5-10 minutes. Continue?')) {
      return;
    }

    setUpdatingPrices(true);
    setUpdateProgress('Finding products with placeholder prices...');
    setUpdateStats(null);

    try {
      const { data: productsToFix } = await supabase
        .from('products')
        .select('sku')
        .eq('price', 29.99);

      if (!productsToFix || productsToFix.length === 0) {
        setUpdateProgress('No products need fixing!');
        setUpdatingPrices(false);
        return;
      }

      setUpdateStats({
        current: 0,
        total: productsToFix.length,
        updated: 0,
        inserted: 0,
        errors: 0,
      });

      const functionUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/lookup-product-price`;
      const headers = {
        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      };

      let updated = 0;
      let notFound = 0;

      for (let i = 0; i < productsToFix.length; i++) {
        const product = productsToFix[i];
        setUpdateProgress(`Looking up ${product.sku} (${i + 1}/${productsToFix.length})...`);

        try {
          const response = await fetch(functionUrl, {
            method: 'POST',
            headers,
            body: JSON.stringify({ sku: product.sku }),
          });

          const result = await response.json();

          if (result.success && result.updated) {
            updated++;
          } else {
            notFound++;
          }
        } catch (error) {
          console.error(`Error looking up ${product.sku}:`, error);
          notFound++;
        }

        setUpdateStats({
          current: i + 1,
          total: productsToFix.length,
          updated,
          inserted: 0,
          errors: notFound,
        });

        if (i < productsToFix.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }

      setUpdateProgress(`Complete! Updated ${updated} products. ${notFound > 0 ? `${notFound} products not found on either website (likely discontinued).` : ''}`);
      setTimeout(() => {
        loadStats();
        setUpdateProgress('');
        setUpdateStats(null);
      }, 8000);
    } catch (error) {
      console.error('Error fixing prices:', error);
      setUpdateProgress(`Error: ${error instanceof Error ? error.message : 'Failed to fix prices'}`);
      setUpdateStats(null);
    } finally {
      setUpdatingPrices(false);
    }
  };

  const handleUpdatePrices = async (source: 'brickshop' | '2ttoys') => {
    if (!confirm(`Are you sure you want to update all product prices from ${source === 'brickshop' ? 'Brickshop.nl' : '2ttoys.nl'}? This will take 10-15 minutes.`)) {
      return;
    }

    setUpdatingPrices(true);
    setUpdateProgress(`Fetching themes...`);
    setUpdateStats(null);

    try {
      const { data: themes } = await supabase
        .from('themes')
        .select('id, name, slug')
        .order('name');

      if (!themes || themes.length === 0) {
        setUpdateProgress('No themes found');
        return;
      }

      setUpdateStats({
        current: 0,
        total: themes.length,
        updated: 0,
        inserted: 0,
        errors: 0,
      });

      const functionUrl = source === 'brickshop'
        ? `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/scrape-lego-products`
        : `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/scrape-2ttoys-products`;

      const headers = {
        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      };

      let totalUpdated = 0;
      let totalInserted = 0;
      let totalErrors = 0;

      for (let i = 0; i < themes.length; i++) {
        const theme = themes[i];
        setUpdateProgress(`Processing ${theme.name} (${i + 1}/${themes.length})...`);

        try {
          const payload = source === 'brickshop'
            ? { theme: `lego-${theme.slug}`, themeSlug: theme.slug }
            : { categorySlug: `lego-${theme.slug}` };

          const response = await fetch(functionUrl, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
          });

          if (response.ok) {
            const result = await response.json();
            totalUpdated += result.updated || 0;
            totalInserted += result.inserted || 0;
            if (result.errors) {
              totalErrors += Array.isArray(result.errors) ? result.errors.length : 1;
            }
          } else {
            totalErrors++;
          }
        } catch (error) {
          console.error(`Error processing ${theme.name}:`, error);
          totalErrors++;
        }

        setUpdateStats({
          current: i + 1,
          total: themes.length,
          updated: totalUpdated,
          inserted: totalInserted,
          errors: totalErrors,
        });

        if (i < themes.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 1500));
        }
      }

      setUpdateProgress(`Complete! Updated ${totalUpdated} products, inserted ${totalInserted} new products. ${totalErrors > 0 ? `Errors: ${totalErrors}` : ''}`);
      setTimeout(() => {
        loadStats();
        setUpdateProgress('');
        setUpdateStats(null);
      }, 8000);
    } catch (error) {
      console.error('Error updating prices:', error);
      setUpdateProgress(`Error: ${error instanceof Error ? error.message : 'Failed to update prices'}`);
      setUpdateStats(null);
    } finally {
      setUpdatingPrices(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage your LEGO store</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900 mb-1">{stats.totalProducts}</p>
            <p className="text-gray-600 text-sm">Total Products</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900 mb-1">{stats.totalOrders}</p>
            <p className="text-gray-600 text-sm">Total Orders</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900 mb-1">€{stats.totalRevenue.toFixed(0)}</p>
            <p className="text-gray-600 text-sm">Total Revenue</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900 mb-1">{stats.pendingOrders}</p>
            <p className="text-gray-600 text-sm">Pending Orders</p>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Actieve Bestellingen</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-amber-500">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">In afwachting van betaling</p>
                  <p className="text-2xl font-bold text-gray-900">{activeOrderStats.pending_payment.count}</p>
                </div>
              </div>
              <div className="pt-3 border-t border-gray-100">
                <p className="text-sm text-gray-500">Totale waarde</p>
                <p className="text-lg font-semibold text-amber-600">{activeOrderStats.pending_payment.total.toFixed(2)} EUR</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-blue-500">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Loader className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">In verwerking</p>
                  <p className="text-2xl font-bold text-gray-900">{activeOrderStats.processing.count}</p>
                </div>
              </div>
              <div className="pt-3 border-t border-gray-100">
                <p className="text-sm text-gray-500">Totale waarde</p>
                <p className="text-lg font-semibold text-blue-600">{activeOrderStats.processing.total.toFixed(2)} EUR</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-orange-500">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Incomplete</p>
                  <p className="text-2xl font-bold text-gray-900">{activeOrderStats.incomplete.count}</p>
                </div>
              </div>
              <div className="pt-3 border-t border-gray-100">
                <p className="text-sm text-gray-500">Totale waarde</p>
                <p className="text-lg font-semibold text-orange-600">{activeOrderStats.incomplete.total.toFixed(2)} EUR</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link
            to="/admin/products"
            className="bg-white rounded-xl shadow-sm p-8 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center">
                <Package className="w-8 h-8 text-blue-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Manage Products</h3>
            <p className="text-gray-600">Add, edit, and remove products from your store</p>
          </Link>

          <Link
            to="/admin/orders"
            className="bg-white rounded-xl shadow-sm p-8 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-16 h-16 bg-green-100 rounded-xl flex items-center justify-center">
                <ShoppingBag className="w-8 h-8 text-green-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Manage Orders</h3>
            <p className="text-gray-600">View and process customer orders</p>
          </Link>

          <Link
            to="/admin/contact-submissions"
            className="bg-white rounded-xl shadow-sm p-8 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-16 h-16 bg-pink-100 rounded-xl flex items-center justify-center">
                <MessageSquare className="w-8 h-8 text-pink-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Contact Messages</h3>
            <p className="text-gray-600">View and respond to customer inquiries</p>
          </Link>

          <Link
            to="/admin/reviews"
            className="bg-white rounded-xl shadow-sm p-8 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-16 h-16 bg-yellow-100 rounded-xl flex items-center justify-center">
                <Star className="w-8 h-8 text-yellow-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Review Moderation</h3>
            <p className="text-gray-600">Approve or reject customer reviews</p>
          </Link>

          <div className="bg-white rounded-xl shadow-sm p-8">
            <div className="flex items-center justify-between mb-4">
              <div className="w-16 h-16 bg-emerald-100 rounded-xl flex items-center justify-center">
                <RefreshCw className={`w-8 h-8 text-emerald-600 ${updatingPrices ? 'animate-spin' : ''}`} />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Update Prices</h3>
            <p className="text-gray-600 mb-4">Sync prices from external sources</p>

            {updateProgress && (
              <div className="mb-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
                <div className="font-medium">{updateProgress}</div>
                {updateStats && (
                  <div className="mt-2 space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span>Progress:</span>
                      <span className="font-semibold">{updateStats.current}/{updateStats.total} themes</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Updated:</span>
                      <span className="font-semibold text-green-600">{updateStats.updated}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Inserted:</span>
                      <span className="font-semibold text-blue-600">{updateStats.inserted}</span>
                    </div>
                    {updateStats.errors > 0 && (
                      <div className="flex justify-between">
                        <span>Not Found:</span>
                        <span className="font-semibold text-amber-600">{updateStats.errors}</span>
                      </div>
                    )}
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                      <div
                        className="bg-emerald-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(updateStats.current / updateStats.total) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-col space-y-2">
              <button
                onClick={() => handleUpdatePrices('brickshop')}
                disabled={updatingPrices}
                className="w-full px-4 py-2 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                {updatingPrices ? 'Updating...' : 'Update All from Brickshop.nl'}
              </button>
              <button
                onClick={handleFixPlaceholderPrices}
                disabled={updatingPrices}
                className="w-full px-4 py-2 bg-amber-600 text-white rounded-lg font-semibold hover:bg-amber-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                {updatingPrices ? 'Fixing...' : 'Fix €29.99 Prices'}
              </button>
              <div className="mt-2 p-2 bg-blue-50 rounded text-xs text-blue-700">
                <p className="font-medium mb-1">💡 Tip:</p>
                <p>Use "Fix €29.99 Prices" to update individual products by looking up their current prices from both sources.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
