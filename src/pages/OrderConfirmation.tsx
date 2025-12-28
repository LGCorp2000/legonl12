import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Order, OrderItem } from '../types';
import { CheckCircle, Package, Truck, Clock, Check } from 'lucide-react';
import { CheckoutProgress } from '../components/CheckoutProgress';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { CheckmarkAnimation } from '../components/CheckmarkAnimation';
import { useLanguage } from '../contexts/LanguageContext';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function OrderConfirmation() {
  const { orderId } = useParams();
  const { t } = useLanguage();
  const [order, setOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const conversionTracked = useRef(false);

  useEffect(() => {
    if (order && !conversionTracked.current && window.gtag) {
      window.gtag('event', 'conversion', {
        'send_to': 'AW-17792749273/2NWbCLjk1s8bENmdn6RC',
        'value': order.total_amount,
        'currency': 'EUR',
        'transaction_id': order.id
      });
      conversionTracked.current = true;
    }
  }, [order]);

  useEffect(() => {
    if (orderId) {
      loadOrder(orderId);

      const channel = supabase
        .channel(`order-${orderId}`)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'orders',
            filter: `id=eq.${orderId}`,
          },
          (payload) => {
            console.log('Order updated:', payload);
            setOrder(payload.new as Order);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [orderId]);

  const loadOrder = async (id: string) => {
    const { data: orderData } = await supabase
      .from('orders')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (orderData) {
      setOrder(orderData);

      const { data: itemsData } = await supabase
        .from('order_items')
        .select('*, product:products(*)')
        .eq('order_id', id);

      setOrderItems(itemsData || []);
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600 font-medium">Loading order...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Order not found</h2>
          <Link to="/account/orders" className="text-red-600 hover:text-red-700">
            View all orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <CheckoutProgress currentStep="complete" />
        <div className="bg-white rounded-2xl luxury-shadow-lg p-8 mb-8 animate-scale-in">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <CheckmarkAnimation size={100} color="#10B981" duration={800} />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Confirmed!</h1>
            <p className="text-gray-600">Thank you for your order. We'll send you shipping updates.</p>
          </div>

          <div className="border-t border-b border-gray-200 py-6 mb-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500 mb-1">Order Number</p>
                <p className="font-semibold">#{order.id.slice(0, 8)}</p>
              </div>
              <div>
                <p className="text-gray-500 mb-1">Order Date</p>
                <p className="font-semibold">{new Date(order.created_at).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-gray-500 mb-1">Total Amount</p>
                <p className="font-semibold text-lg">€{order.total_amount.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-gray-500 mb-1">Status</p>
                <span className="inline-block bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-semibold">
                  {t(`orders.${order.status}`) !== `orders.${order.status}` ? t(`orders.${order.status}`) : order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Order Tracking</h2>
            <div className="relative">
              {[
                { key: 'pending', label: 'Order Placed', icon: Clock },
                { key: 'processing', label: 'Processing', icon: Package },
                { key: 'shipped', label: 'Shipped', icon: Truck },
                { key: 'delivered', label: 'Delivered', icon: CheckCircle }
              ].map((step, index, array) => {
                const statusOrder = ['pending', 'pending_payment', 'processing', 'shipped', 'delivered'];
                const normalizedStatus = order.status === 'pending_payment' ? 'pending_payment' : order.status;
                const currentIndex = statusOrder.indexOf(normalizedStatus);
                const stepIndex = step.key === 'pending'
                  ? Math.max(statusOrder.indexOf('pending'), statusOrder.indexOf('pending_payment'))
                  : statusOrder.indexOf(step.key);
                const isComplete = step.key === 'pending'
                  ? (normalizedStatus === 'pending' || normalizedStatus === 'pending_payment' || currentIndex > 1)
                  : stepIndex <= currentIndex && stepIndex !== -1;
                const isCurrent = step.key === 'pending'
                  ? (normalizedStatus === 'pending' || normalizedStatus === 'pending_payment')
                  : stepIndex === currentIndex;
                const StepIcon = step.icon;

                return (
                  <div key={step.key} className="relative flex items-center mb-8 last:mb-0">
                    {index !== array.length - 1 && (
                      <div
                        className={`absolute left-6 top-12 w-0.5 h-16 -ml-px transition-colors ${
                          stepIndex < currentIndex ? 'bg-green-500' : 'bg-gray-200'
                        }`}
                      />
                    )}
                    <div className="flex items-center flex-1">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all z-10 ${
                          isComplete
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-200 text-gray-400'
                        } ${isCurrent ? 'ring-4 ring-green-200 scale-110' : ''}`}
                      >
                        {isComplete ? <Check className="w-6 h-6" /> : <StepIcon className="w-6 h-6" />}
                      </div>
                      <div className="ml-4 flex-1">
                        <p className={`font-semibold ${isComplete ? 'text-gray-900' : 'text-gray-400'}`}>
                          {step.label}
                        </p>
                        {isCurrent && (
                          <p className="text-sm text-green-600 font-medium animate-pulse">In Progress</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Order Items</h2>
            <div className="space-y-4">
              {orderItems.map((item) => (
                <div key={item.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  {item.product && (
                    <>
                      <img
                        src={item.product.images[0] || 'https://images.pexels.com/photos/163036/legos-toys-construction-childhood-163036.jpeg'}
                        alt={item.product.name}
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{item.product.name}</h3>
                        <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                      </div>
                      <p className="font-bold text-gray-900">€{(item.price_at_purchase * item.quantity).toFixed(2)}</p>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

          {(order.shipping_address || order.customer_name) && (
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <Truck className="w-5 h-5 mr-2" />
                Shipping Address
              </h2>
              <div className="p-4 bg-gray-50 rounded-lg">
                {order.customer_name && <p className="font-semibold">{order.customer_name}</p>}
                {order.shipping_address && <p className="text-gray-600">{order.shipping_address}</p>}
                {(order.shipping_postal_code || order.shipping_city) && (
                  <p className="text-gray-600">
                    {order.shipping_postal_code} {order.shipping_city}
                  </p>
                )}
                {order.shipping_country && <p className="text-gray-600">{order.shipping_country}</p>}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              to="/products"
              className="flex-1 bg-red-600 text-white py-3 px-6 rounded-lg font-semibold text-center hover:bg-red-700 transition-colors"
            >
              Continue Shopping
            </Link>
            <Link
              to="/account/orders"
              className="flex-1 bg-gray-100 text-gray-900 py-3 px-6 rounded-lg font-semibold text-center hover:bg-gray-200 transition-colors"
            >
              View All Orders
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
