import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { supabase } from '../../lib/supabase';
import { Order } from '../../types';
import { X, MapPin, Save, ChevronDown, ChevronRight, Package, Mail, AlertCircle, Merge, Loader2, CreditCard, Trash2, CheckCircle2 } from 'lucide-react';

interface EditingOrder {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  shipping_city: string;
  shipping_postal_code: string;
  shipping_country: string;
}

interface IncompleteDuplicateGroup {
  key: string;
  customerName: string;
  totalAmount: number;
  itemCount: number;
  orders: Order[];
  selectedOrderId: string;
}

export function AdminOrders() {
  const { isAdmin, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingOrder, setEditingOrder] = useState<EditingOrder | null>(null);
  const [saving, setSaving] = useState(false);
  const [expandedOrders, setExpandedOrders] = useState<Set<string>>(new Set());
  const [duplicateGroups, setDuplicateGroups] = useState<Order[][]>([]);
  const [showDuplicates, setShowDuplicates] = useState(false);
  const [sendingEmail, setSendingEmail] = useState<string | null>(null);
  const [sendingReminder, setSendingReminder] = useState<string | null>(null);
  const [incompleteDuplicates, setIncompleteDuplicates] = useState<IncompleteDuplicateGroup[]>([]);
  const [showIncompleteMerge, setShowIncompleteMerge] = useState(false);
  const [mergingGroup, setMergingGroup] = useState<string | null>(null);
  const [mergingAll, setMergingAll] = useState(false);

  useEffect(() => {
    if (authLoading) return;

    if (!isAdmin) {
      navigate('/');
      return;
    }
    loadOrders();
  }, [isAdmin, authLoading, navigate]);

  const loadOrders = async () => {
    const { data } = await supabase
      .from('orders')
      .select(`
        *,
        items:order_items(
          id,
          product_id,
          quantity,
          price_at_purchase,
          product_name
        )
      `)
      .order('created_at', { ascending: false });
    setOrders(data || []);
    detectDuplicates(data || []);
    detectIncompleteDuplicates(data || []);
    setLoading(false);
  };

  const detectIncompleteDuplicates = (allOrders: Order[]) => {
    const incompleteOrders = allOrders.filter(o => o.status === 'incomplete');
    const groupMap = new Map<string, Order[]>();

    incompleteOrders.forEach(order => {
      const normalizedName = (order.customer_name || '').trim().toLowerCase();
      const amount = order.total_amount.toFixed(2);
      const itemCount = order.items?.length || 0;
      const key = `${normalizedName}|${amount}|${itemCount}`;

      if (!groupMap.has(key)) {
        groupMap.set(key, []);
      }
      groupMap.get(key)!.push(order);
    });

    const duplicateGroups: IncompleteDuplicateGroup[] = [];
    groupMap.forEach((orders, key) => {
      if (orders.length > 1) {
        const sortedOrders = orders.sort((a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        duplicateGroups.push({
          key,
          customerName: sortedOrders[0].customer_name || 'Unknown',
          totalAmount: sortedOrders[0].total_amount,
          itemCount: sortedOrders[0].items?.length || 0,
          orders: sortedOrders,
          selectedOrderId: sortedOrders[0].id,
        });
      }
    });

    duplicateGroups.sort((a, b) => b.orders.length - a.orders.length);
    setIncompleteDuplicates(duplicateGroups);
  };

  const updateSelectedOrder = (groupKey: string, orderId: string) => {
    setIncompleteDuplicates(prev =>
      prev.map(group =>
        group.key === groupKey
          ? { ...group, selectedOrderId: orderId }
          : group
      )
    );
  };

  const mergeIncompleteGroup = async (group: IncompleteDuplicateGroup) => {
    setMergingGroup(group.key);
    try {
      const orderIdsToCancel = group.orders
        .filter(o => o.id !== group.selectedOrderId)
        .map(o => o.id);

      await supabase
        .from('orders')
        .update({ status: 'cancelled' })
        .in('id', orderIdsToCancel);

      await loadOrders();
    } catch (err) {
      console.error('Error merging group:', err);
      alert('Failed to merge orders. Please try again.');
    } finally {
      setMergingGroup(null);
    }
  };

  const mergeAllIncompleteGroups = async () => {
    const confirmed = window.confirm(
      `Merge all ${incompleteDuplicates.length} duplicate groups? This will keep the selected order in each group and cancel ${incompleteDuplicates.reduce((sum, g) => sum + g.orders.length - 1, 0)} duplicate orders.`
    );

    if (!confirmed) return;

    setMergingAll(true);
    try {
      const allOrderIdsToCancel: string[] = [];
      incompleteDuplicates.forEach(group => {
        group.orders.forEach(order => {
          if (order.id !== group.selectedOrderId) {
            allOrderIdsToCancel.push(order.id);
          }
        });
      });

      await supabase
        .from('orders')
        .update({ status: 'cancelled' })
        .in('id', allOrderIdsToCancel);

      await loadOrders();
      alert(`Successfully cancelled ${allOrderIdsToCancel.length} duplicate orders.`);
    } catch (err) {
      console.error('Error merging all groups:', err);
      alert('Failed to merge orders. Please try again.');
    } finally {
      setMergingAll(false);
    }
  };

  const detectDuplicates = (allOrders: Order[]) => {
    const groups: Order[][] = [];
    const processed = new Set<string>();

    allOrders.forEach((order, index) => {
      if (processed.has(order.id)) return;

      const duplicates = allOrders.filter((other, otherIndex) => {
        if (index === otherIndex || processed.has(other.id)) return false;

        const sameEmail = order.customer_email?.toLowerCase() === other.customer_email?.toLowerCase();
        const sameName = order.customer_name?.toLowerCase() === other.customer_name?.toLowerCase();
        const similarAmount = Math.abs(order.total_amount - other.total_amount) < 0.01;

        const orderTime = new Date(order.created_at).getTime();
        const otherTime = new Date(other.created_at).getTime();
        const timeDiff = Math.abs(orderTime - otherTime);
        const within30Minutes = timeDiff < 30 * 60 * 1000;

        const sameItemCount = order.items?.length === other.items?.length;

        return sameEmail && similarAmount && within30Minutes && sameItemCount;
      });

      if (duplicates.length > 0) {
        const group = [order, ...duplicates];
        groups.push(group);
        group.forEach(o => processed.add(o.id));
      }
    });

    setDuplicateGroups(groups);
  };

  const mergeDuplicateOrders = async (group: Order[]) => {
    if (group.length < 2) return;

    const confirmed = window.confirm(
      `Merge ${group.length} duplicate orders? The first order will be kept and others will be marked as cancelled.`
    );

    if (!confirmed) return;

    try {
      const keepOrder = group[0];
      const duplicateIds = group.slice(1).map(o => o.id);

      await supabase
        .from('orders')
        .update({ status: 'cancelled' })
        .in('id', duplicateIds);

      await loadOrders();
      alert('Duplicate orders have been cancelled. The primary order is kept active.');
    } catch (err) {
      console.error('Error merging duplicates:', err);
      alert('Failed to merge orders. Please try again.');
    }
  };

  const sendOrderConfirmation = async (orderId: string) => {
    setSendingEmail(orderId);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-order-confirmation`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({ orderId }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Email send failed:', errorData);
        throw new Error(errorData.details || 'Failed to send email');
      }

      const result = await response.json();
      console.log('Email sent successfully:', result);
      alert('Order confirmation email sent successfully!');
    } catch (err) {
      console.error('Error sending email:', err);
      alert(`Failed to send confirmation email: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setSendingEmail(null);
    }
  };

  const sendPaymentReminder = async (orderId: string) => {
    setSendingReminder(orderId);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-payment-reminder`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({ orderId }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Payment reminder send failed:', errorData);
        throw new Error(errorData.details || 'Failed to send payment reminder');
      }

      const result = await response.json();
      console.log('Payment reminder sent successfully:', result);
      alert('Payment reminder email sent successfully (Dutch)!');
    } catch (err) {
      console.error('Error sending payment reminder:', err);
      alert(`Failed to send payment reminder: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setSendingReminder(null);
    }
  };

  const toggleOrderExpanded = (orderId: string) => {
    const newExpanded = new Set(expandedOrders);
    if (newExpanded.has(orderId)) {
      newExpanded.delete(orderId);
    } else {
      newExpanded.add(orderId);
    }
    setExpandedOrders(newExpanded);
  };

  const updateStatus = async (orderId: string, status: string) => {
    await supabase.from('orders').update({ status }).eq('id', orderId);
    loadOrders();
  };

  const openEditModal = (order: Order) => {
    setEditingOrder({
      id: order.id,
      customer_name: order.customer_name || '',
      customer_email: order.customer_email || '',
      customer_phone: order.customer_phone || '',
      shipping_address: order.shipping_address || '',
      shipping_city: order.shipping_city || '',
      shipping_postal_code: order.shipping_postal_code || '',
      shipping_country: order.shipping_country || '',
    });
  };

  const saveOrderDetails = async () => {
    if (!editingOrder) return;
    setSaving(true);
    await supabase.from('orders').update({
      customer_name: editingOrder.customer_name,
      customer_email: editingOrder.customer_email,
      customer_phone: editingOrder.customer_phone,
      shipping_address: editingOrder.shipping_address,
      shipping_city: editingOrder.shipping_city,
      shipping_postal_code: editingOrder.shipping_postal_code,
      shipping_country: editingOrder.shipping_country,
    }).eq('id', editingOrder.id);
    setSaving(false);
    setEditingOrder(null);
    loadOrders();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'incomplete': return 'bg-orange-100 text-orange-800 border border-orange-300';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'pending_payment': return 'bg-amber-100 text-amber-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-purple-100 text-purple-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    const translated = t(`orders.${status}`);
    if (translated !== `orders.${status}`) {
      return translated;
    }
    switch (status) {
      case 'incomplete': return 'Incomplete (Not Confirmed)';
      case 'pending_payment': return 'Pending Payment';
      default: return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Manage Orders</h1>

        {incompleteDuplicates.length > 0 && (
          <div className="mb-6 bg-orange-50 border border-orange-300 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Merge className="w-5 h-5 text-orange-600" />
                <h2 className="text-lg font-semibold text-orange-900">
                  Merge Incomplete Orders ({incompleteDuplicates.length} group{incompleteDuplicates.length !== 1 ? 's' : ''})
                </h2>
                <span className="text-sm text-orange-700 ml-2">
                  {incompleteDuplicates.reduce((sum, g) => sum + g.orders.length, 0)} total orders
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowIncompleteMerge(!showIncompleteMerge)}
                  className="text-sm text-orange-700 hover:text-orange-900 font-medium"
                >
                  {showIncompleteMerge ? 'Hide' : 'Show'} Details
                </button>
                <button
                  onClick={mergeAllIncompleteGroups}
                  disabled={mergingAll}
                  className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50"
                >
                  {mergingAll ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Merge className="w-4 h-4" />
                  )}
                  Merge All Groups
                </button>
              </div>
            </div>

            <p className="text-sm text-orange-800 mb-4">
              Found duplicate incomplete orders from the same customer with matching order value and product count.
              Select which order to keep in each group, then merge to cancel the duplicates.
            </p>

            {showIncompleteMerge && (
              <div className="space-y-4 mt-4">
                {incompleteDuplicates.map((group) => (
                  <div key={group.key} className="bg-white rounded-lg border border-orange-200 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-semibold text-gray-900">{group.customerName}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                          <span className="font-medium text-orange-700">{group.orders.length} duplicate orders</span>
                          <span>Total: EUR {group.totalAmount.toFixed(2)}</span>
                          <span>{group.itemCount} product{group.itemCount !== 1 ? 's' : ''}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => mergeIncompleteGroup(group)}
                        disabled={mergingGroup === group.key}
                        className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50"
                      >
                        {mergingGroup === group.key ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Merge className="w-4 h-4" />
                        )}
                        Merge Group
                      </button>
                    </div>
                    <div className="space-y-2">
                      {group.orders.map((order) => {
                        const isSelected = order.id === group.selectedOrderId;
                        return (
                          <div
                            key={order.id}
                            onClick={() => updateSelectedOrder(group.key, order.id)}
                            className={`flex items-center justify-between text-sm p-3 rounded-lg cursor-pointer transition-all ${
                              isSelected
                                ? 'bg-green-50 border-2 border-green-400'
                                : 'bg-gray-50 border border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                                isSelected ? 'bg-green-500 text-white' : 'bg-gray-200'
                              }`}>
                                {isSelected && <CheckCircle2 className="w-4 h-4" />}
                              </div>
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                isSelected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-700'
                              }`}>
                                {isSelected ? 'Keep' : 'Cancel'}
                              </span>
                              <span className="font-mono font-medium">{order.order_number}</span>
                              <span className="text-gray-500">{new Date(order.created_at).toLocaleString()}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-xs text-gray-500">{order.customer_email}</span>
                              {!isSelected && <Trash2 className="w-4 h-4 text-red-400" />}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {duplicateGroups.length > 0 && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-600" />
                <h2 className="text-lg font-semibold text-amber-900">
                  {duplicateGroups.length} Duplicate Order Group{duplicateGroups.length !== 1 ? 's' : ''} Detected
                </h2>
              </div>
              <button
                onClick={() => setShowDuplicates(!showDuplicates)}
                className="text-sm text-amber-700 hover:text-amber-900 font-medium"
              >
                {showDuplicates ? 'Hide' : 'Show'} Details
              </button>
            </div>

            {showDuplicates && (
              <div className="space-y-3 mt-4">
                {duplicateGroups.map((group, groupIndex) => (
                  <div key={groupIndex} className="bg-white rounded-lg border border-amber-200 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-semibold text-gray-900">{group[0].customer_name}</p>
                        <p className="text-sm text-gray-600">{group[0].customer_email}</p>
                        <p className="text-sm text-gray-500 mt-1">{group.length} duplicate orders found</p>
                      </div>
                      <button
                        onClick={() => mergeDuplicateOrders(group)}
                        className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
                      >
                        <Merge className="w-4 h-4" />
                        Merge & Cancel Duplicates
                      </button>
                    </div>
                    <div className="space-y-2">
                      {group.map((order, idx) => (
                        <div key={order.id} className="flex items-center justify-between text-sm bg-gray-50 p-2 rounded">
                          <div className="flex items-center gap-3">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${idx === 0 ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-700'}`}>
                              {idx === 0 ? 'Keep' : 'Cancel'}
                            </span>
                            <span className="font-mono font-medium">{order.order_number}</span>
                            <span className="text-gray-500">{new Date(order.created_at).toLocaleString()}</span>
                          </div>
                          <span className="font-semibold">€{order.total_amount.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase w-8"></th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reference #</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Products</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase min-w-[240px]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {orders.map((order) => {
                    const isExpanded = expandedOrders.has(order.id);
                    const itemCount = order.items?.length || 0;

                    const isIncomplete = order.status === 'incomplete';

                    return (
                      <>
                        <tr key={order.id} className={`hover:bg-gray-50 ${isIncomplete ? 'bg-orange-50/50' : ''}`}>
                          <td className="px-4 py-4">
                            <button
                              onClick={() => toggleOrderExpanded(order.id)}
                              className="p-1 hover:bg-gray-200 rounded transition-colors"
                              title="Show products"
                            >
                              {isExpanded ? (
                                <ChevronDown className="w-4 h-4 text-gray-600" />
                              ) : (
                                <ChevronRight className="w-4 h-4 text-gray-600" />
                              )}
                            </button>
                          </td>
                          <td className="px-4 py-4">
                            <span className="text-sm font-mono font-bold text-gray-900 bg-gray-100 px-2 py-1 rounded">
                              {order.order_number || order.id.slice(0, 8)}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <div className="text-sm font-medium text-gray-900">{order.customer_name || '-'}</div>
                            <div className="text-xs text-gray-500">{order.customer_email || '-'}</div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2">
                              <Package className="w-4 h-4 text-gray-400" />
                              <span className="text-sm text-gray-600">{itemCount} item{itemCount !== 1 ? 's' : ''}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-600">{new Date(order.created_at).toLocaleDateString()}</td>
                          <td className="px-4 py-4 text-sm font-semibold">{order.total_amount.toFixed(2)} EUR</td>
                          <td className="px-4 py-4">
                            <span className={`text-xs font-medium px-2 py-1 rounded ${
                              order.payment_method === 'bank_transfer' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                            }`}>
                              {order.payment_method === 'bank_transfer' ? 'Bank Transfer' : order.payment_method || 'N/A'}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                              {getStatusLabel(order.status)}
                            </span>
                          </td>
                          <td className="px-4 py-4 min-w-[240px]">
                            <div className="flex items-center gap-2 flex-nowrap">
                              <select
                                value={order.status}
                                onChange={(e) => updateStatus(order.id, e.target.value)}
                                className="text-sm border border-gray-300 rounded-lg px-3 py-1 focus:ring-2 focus:ring-blue-500 flex-shrink-0"
                              >
                                <option value="incomplete">Incomplete</option>
                                <option value="pending">Pending</option>
                                <option value="pending_payment">Pending Payment</option>
                                <option value="processing">Processing</option>
                                <option value="shipped">Shipped</option>
                                <option value="delivered">Delivered</option>
                                <option value="cancelled">Cancelled</option>
                              </select>
                              <button
                                onClick={() => sendOrderConfirmation(order.id)}
                                disabled={sendingEmail === order.id}
                                className="p-2 text-green-600 bg-green-50 hover:text-green-700 hover:bg-green-100 rounded-lg transition-colors disabled:opacity-50 border border-green-200 flex-shrink-0"
                                title="Resend Order Confirmation Email"
                              >
                                {sendingEmail === order.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Mail className="w-4 h-4" />
                                )}
                              </button>
                              <button
                                onClick={() => sendPaymentReminder(order.id)}
                                disabled={sendingReminder === order.id}
                                className="p-2 text-amber-600 bg-amber-50 hover:text-amber-700 hover:bg-amber-100 rounded-lg transition-colors disabled:opacity-50 border border-amber-200 flex-shrink-0"
                                title="Send Payment Reminder (Dutch)"
                              >
                                {sendingReminder === order.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <CreditCard className="w-4 h-4" />
                                )}
                              </button>
                              <button
                                onClick={() => openEditModal(order)}
                                className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex-shrink-0"
                                title="Edit Address"
                              >
                                <MapPin className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                        {isExpanded && order.items && order.items.length > 0 && (
                          <tr key={`${order.id}-items`}>
                            <td colSpan={9} className="px-4 py-4 bg-gray-50">
                              <div className="space-y-2">
                                <h4 className="text-sm font-semibold text-gray-700 mb-3">Order Items:</h4>
                                <div className="space-y-2">
                                  {order.items.map((item, idx) => (
                                    <div key={item.id} className="flex items-center justify-between bg-white p-3 rounded-lg border border-gray-200">
                                      <div className="flex items-center gap-3">
                                        <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                          {idx + 1}
                                        </span>
                                        <div>
                                          <div className="text-sm font-medium text-gray-900">
                                            {item.product_name || 'Unknown Product'}
                                          </div>
                                          <div className="text-xs text-gray-500">
                                            Quantity: {item.quantity}
                                          </div>
                                        </div>
                                      </div>
                                      <div className="text-right">
                                        <div className="text-sm font-semibold text-gray-900">
                                          €{item.price_at_purchase.toFixed(2)}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                          per item
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {editingOrder && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="text-lg font-semibold">Edit Order Details</h2>
                <button
                  onClick={() => setEditingOrder(null)}
                  className="p-1 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
                  <input
                    type="text"
                    value={editingOrder.customer_name}
                    onChange={(e) => setEditingOrder({ ...editingOrder, customer_name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={editingOrder.customer_email}
                    onChange={(e) => setEditingOrder({ ...editingOrder, customer_email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={editingOrder.customer_phone}
                    onChange={(e) => setEditingOrder({ ...editingOrder, customer_phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
                  <input
                    type="text"
                    value={editingOrder.shipping_address}
                    onChange={(e) => setEditingOrder({ ...editingOrder, shipping_address: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                    <input
                      type="text"
                      value={editingOrder.shipping_city}
                      onChange={(e) => setEditingOrder({ ...editingOrder, shipping_city: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code</label>
                    <input
                      type="text"
                      value={editingOrder.shipping_postal_code}
                      onChange={(e) => setEditingOrder({ ...editingOrder, shipping_postal_code: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                  <input
                    type="text"
                    value={editingOrder.shipping_country}
                    onChange={(e) => setEditingOrder({ ...editingOrder, shipping_country: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="p-4 border-t bg-gray-50 flex justify-end gap-3">
                <button
                  onClick={() => setEditingOrder(null)}
                  className="px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={saveOrderDetails}
                  disabled={saving}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
