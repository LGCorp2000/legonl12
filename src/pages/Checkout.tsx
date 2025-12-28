import { useState, FormEvent, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import { Lock, Building2, X, Copy, Check, Loader2, AlertTriangle, Package, Eye, EyeOff, UserPlus } from 'lucide-react';
import { CheckoutProgress } from '../components/CheckoutProgress';
import { BankTransferQR } from '../components/BankTransferQR';
import { AddressAutocomplete } from '../components/AddressAutocomplete';

export function Checkout() {
  const navigate = useNavigate();
  const { items, totalPrice, clearCart } = useCart();
  const { user, loading: authLoading } = useAuth();
  const { success, error } = useToast();
  const { t } = useLanguage();
  const isProcessingRef = useRef(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: user?.email || '',
    address: '',
    city: '',
    postalCode: '',
    country: 'Netherlands',
  });

  const [processing, setProcessing] = useState(false);
  const [orderCompleted, setOrderCompleted] = useState(false);
  const [checkoutAsGuest, setCheckoutAsGuest] = useState(!user);
  const [paymentMethod, setPaymentMethod] = useState<'bank_transfer'>('bank_transfer');
  const [showBankTransferModal, setShowBankTransferModal] = useState(false);
  const [orderReference, setOrderReference] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [createAccount, setCreateAccount] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [incompleteOrderId, setIncompleteOrderId] = useState<string | null>(null);

  const bankDetails = {
    accountName: 'NextCorp C.V.',
    iban: 'NL47 FNOM 0644 7853 57',
    bic: 'FNOMNL22',
  };

  useEffect(() => {
    if (showBankTransferModal) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      window.scrollTo(0, 0);
    } else {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [showBankTransferModal]);

  const validatePassword = () => {
    if (!createAccount) return true;

    if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return false;
    }
    if (password !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return false;
    }
    setPasswordError('');
    return true;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validatePassword()) return;

    if (paymentMethod === 'bank_transfer') {
      await createIncompleteOrder();
      return;
    }

    await processOrder();
  };

  const createIncompleteOrder = async () => {
    setProcessing(true);
    try {
      const orderNumber = `ORD-${Date.now().toString(36).slice(-4).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      setOrderReference(orderNumber);

      const shippingCost = totalPrice >= 50 ? 0 : 4.99;
      const finalTotal = totalPrice + shippingCost;

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user?.id || null,
          order_number: orderNumber,
          total_amount: finalTotal,
          status: 'incomplete',
          payment_method: paymentMethod,
          customer_name: formData.fullName,
          customer_email: formData.email,
          shipping_address: formData.address,
          shipping_city: formData.city,
          shipping_postal_code: formData.postalCode,
          shipping_country: formData.country,
        })
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = items.map(item => ({
        order_id: order.id,
        product_id: item.id,
        quantity: item.quantity,
        price_at_purchase: item.price,
        product_name: item.name,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      setIncompleteOrderId(order.id);
      setShowBankTransferModal(true);
    } catch (err) {
      console.error('Error creating incomplete order:', err);
      error('There was an error processing your request. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const processOrder = async () => {
    if (processing || orderCompleted || isProcessingRef.current) {
      console.log('Order processing already in progress, ignoring duplicate call');
      return;
    }

    console.log('Starting order processing...');
    isProcessingRef.current = true;
    setProcessing(true);

    try {
      const productIds = items.map(item => item.id);
      const { data: products, error: stockError } = await supabase
        .from('products')
        .select('id, stock_quantity, name')
        .in('id', productIds);

      if (stockError) throw stockError;

      const outOfStockItems: string[] = [];
      items.forEach(cartItem => {
        const product = products?.find(p => p.id === cartItem.id);
        if (!product) {
          outOfStockItems.push(cartItem.name);
        } else if (product.stock_quantity !== null && product.stock_quantity < cartItem.quantity) {
          outOfStockItems.push(cartItem.name);
        }
      });

      if (outOfStockItems.length > 0) {
        error(`The following items are out of stock: ${outOfStockItems.join(', ')}. Please remove them from your cart.`);
        setProcessing(false);
        isProcessingRef.current = false;
        return;
      }

      let order;

      if (incompleteOrderId) {
        const { data: existingOrder } = await supabase
          .from('orders')
          .select('id, status')
          .eq('id', incompleteOrderId)
          .maybeSingle();

        if (!existingOrder) {
          throw new Error('Order not found');
        }

        if (existingOrder.status !== 'incomplete') {
          console.log('Order already processed with status:', existingOrder.status);
          setProcessing(false);
          isProcessingRef.current = false;
          setOrderCompleted(true);

          if (existingOrder.status === 'pending_payment') {
            success('Order already confirmed!');
          }

          navigate(`/order-confirmation/${incompleteOrderId}`, { replace: true });
          return;
        }

        setOrderCompleted(true);

        const { data: updatedOrder, error: updateError } = await supabase
          .from('orders')
          .update({ status: 'pending_payment' })
          .eq('id', incompleteOrderId)
          .eq('status', 'incomplete')
          .select()
          .maybeSingle();

        if (updateError) {
          console.error('Error updating order:', updateError);
          setOrderCompleted(false);
          throw updateError;
        }

        if (!updatedOrder) {
          console.log('Order was already updated by concurrent request');
          setProcessing(false);
          isProcessingRef.current = false;
          success('Order already confirmed!');
          navigate(`/order-confirmation/${incompleteOrderId}`, { replace: true });
          return;
        }

        console.log('Order successfully updated to pending_payment');
        order = updatedOrder;
      } else {
        const shippingCost = totalPrice >= 50 ? 0 : 4.99;
        const finalTotal = totalPrice + shippingCost;
        const orderNumber = orderReference || `ORD-${Date.now().toString(36).slice(-4).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

        const { data: newOrder, error: orderError } = await supabase
          .from('orders')
          .insert({
            user_id: user?.id || null,
            order_number: orderNumber,
            total_amount: finalTotal,
            status: paymentMethod === 'bank_transfer' ? 'pending_payment' : 'pending',
            payment_method: paymentMethod,
            customer_name: formData.fullName,
            customer_email: formData.email,
            shipping_address: formData.address,
            shipping_city: formData.city,
            shipping_postal_code: formData.postalCode,
            shipping_country: formData.country,
          })
          .select()
          .single();

        if (orderError) throw orderError;

        const orderItems = items.map(item => ({
          order_id: newOrder.id,
          product_id: item.id,
          quantity: item.quantity,
          price_at_purchase: item.price,
          product_name: item.name,
        }));

        const { error: itemsError } = await supabase
          .from('order_items')
          .insert(orderItems);

        if (itemsError) throw itemsError;
        order = newOrder;
      }

      try {
        const emailResponse = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-order-confirmation`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            },
            body: JSON.stringify({ orderId: order.id }),
          }
        );
        if (!emailResponse.ok) {
          console.error('Failed to send confirmation email');
        }
      } catch (emailErr) {
        console.error('Email sending error:', emailErr);
      }

      if (createAccount && !user && password) {
        try {
          const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email: formData.email,
            password: password,
            options: {
              data: {
                full_name: formData.fullName,
              },
            },
          });

          if (signUpError) {
            console.error('Account creation error:', signUpError);
          } else if (signUpData?.user) {
            const { error: updateError } = await supabase
              .from('orders')
              .update({ user_id: signUpData.user.id })
              .eq('id', order.id);

            if (updateError) {
              console.error('Failed to link order to account:', updateError);
            } else {
              success('Account created! Your order is now linked to your account.');
            }
          }
        } catch (accountErr) {
          console.error('Account creation error:', accountErr);
        }
      }

      setOrderCompleted(true);
      setShowBankTransferModal(false);
      success('Order placed successfully!');
      navigate(`/order-confirmation/${order.id}`, { replace: true });
      setTimeout(() => clearCart(), 100);
    } catch (err) {
      console.error('Order error:', err);
      error('There was an error processing your order. Please try again.');
    } finally {
      setProcessing(false);
      isProcessingRef.current = false;
    }
  };

  const fieldLabels: Record<string, string> = {
    reference: 'Payment reference',
    amount: 'Amount',
    iban: 'IBAN',
    bic: 'BIC/SWIFT',
    accountName: 'Account name',
  };

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      success(`${fieldLabels[field] || field} copied to clipboard`, 2000);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      error('Failed to copy to clipboard');
    }
  };

  if (items.length === 0 && !orderCompleted && !processing) {
    navigate('/cart');
    return null;
  }

  const shippingCost = totalPrice >= 50 ? 0 : 4.99;
  const finalTotal = totalPrice + shippingCost;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <CheckoutProgress currentStep="checkout" />
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {!user && (
              <div className="bg-white rounded-2xl luxury-shadow p-6 mb-6">
                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => navigate('/login?redirect=/checkout')}
                    className="text-red-600 hover:text-red-700 font-semibold transition-luxury"
                  >
                    Sign In Instead
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white rounded-2xl luxury-shadow p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">{t('checkout.shippingInformation')}</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('checkout.fullName')}</label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-luxury"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-luxury"
                  />
                </div>

                {!user && (
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={createAccount}
                        onChange={(e) => {
                          setCreateAccount(e.target.checked);
                          if (!e.target.checked) {
                            setPassword('');
                            setConfirmPassword('');
                            setPasswordError('');
                          }
                        }}
                        className="w-5 h-5 rounded border-gray-300 text-red-600 focus:ring-red-500"
                      />
                      <div className="flex items-center gap-2">
                        <UserPlus className="w-4 h-4 text-gray-500 group-hover:text-red-600 transition-colors" />
                        <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors">
                          Create account for faster checkout next time
                        </span>
                      </div>
                    </label>

                    {createAccount && (
                      <div className="mt-4 space-y-3 animate-slide-up">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                          <div className="relative">
                            <input
                              type={showPassword ? 'text' : 'password'}
                              required={createAccount}
                              value={password}
                              onChange={(e) => {
                                setPassword(e.target.value);
                                setPasswordError('');
                              }}
                              placeholder="At least 6 characters"
                              className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-luxury"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                          <div className="relative">
                            <input
                              type={showConfirmPassword ? 'text' : 'password'}
                              required={createAccount}
                              value={confirmPassword}
                              onChange={(e) => {
                                setConfirmPassword(e.target.value);
                                setPasswordError('');
                              }}
                              placeholder="Re-enter your password"
                              className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-luxury"
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                              {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                          </div>
                        </div>

                        {passwordError && (
                          <p className="text-sm text-red-600 flex items-center gap-1">
                            <AlertTriangle className="w-4 h-4" />
                            {passwordError}
                          </p>
                        )}

                        <p className="text-xs text-gray-500">
                          By creating an account, you can track your orders and checkout faster in the future.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('checkout.address')}</label>
                  <AddressAutocomplete
                    value={formData.address}
                    onChange={(address) => setFormData({ ...formData, address })}
                    onAddressSelect={(data) => {
                      setFormData(prev => ({
                        ...prev,
                        address: data.address || prev.address,
                        city: data.city || prev.city,
                        postalCode: data.postalCode || prev.postalCode,
                        country: data.country || prev.country,
                      }));
                    }}
                    placeholder="Start typing your address..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('checkout.city')}</label>
                    <input
                      type="text"
                      required
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-luxury"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('checkout.postalCode')}</label>
                    <input
                      type="text"
                      required
                      value={formData.postalCode}
                      onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-luxury"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('checkout.country')}</label>
                  <select
                    required
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-luxury"
                  >
                    <option>Germany</option>
                    <option>France</option>
                    <option>Italy</option>
                    <option>Spain</option>
                    <option>Netherlands</option>
                    <option>Belgium</option>
                    <option>Austria</option>
                  </select>
                </div>
              </div>

              <div className="mt-8 space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-4">{t('checkout.paymentMethod')}</h3>
                  <div className="space-y-3">
                    <label className="flex items-start p-4 border-2 rounded-xl cursor-pointer transition-luxury hover:border-red-300"
                           style={{ borderColor: paymentMethod === 'bank_transfer' ? '#dc2626' : '#e5e7eb' }}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="bank_transfer"
                        checked={paymentMethod === 'bank_transfer'}
                        onChange={(e) => setPaymentMethod(e.target.value as 'bank_transfer')}
                        className="text-red-600 focus:ring-red-500 mt-0.5"
                      />
                      <div className="ml-3 flex items-center gap-3 flex-1">
                        <Building2 className="w-5 h-5 text-gray-700" />
                        <div className="flex-1">
                          <span className="font-medium text-gray-900 block">{t('checkout.bankTransfer')}</span>
                        </div>
                      </div>
                    </label>
                  </div>
                </div>


                <button
                  type="submit"
                  disabled={processing || authLoading}
                  className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white py-4 px-6 rounded-xl font-semibold hover:shadow-2xl transition-luxury hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center space-x-2 luxury-shadow"
                >
                  <Building2 className="w-5 h-5" />
                  <span>{authLoading ? 'Loading...' : processing ? 'Processing...' : 'Continue'}</span>
                </button>
              </div>
            </form>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl luxury-shadow p-6 sticky top-24">
              <h2 className="text-xl font-bold text-gray-900 mb-6">{t('bankTransferPayment.orderSummary')}</h2>

              <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {item.name} x{item.quantity}
                    </span>
                    <span className="font-semibold">€{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-gray-200 pt-4">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>€{totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span>{shippingCost === 0 ? 'FREE' : `€${shippingCost.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-gray-900 pt-4 border-t border-gray-200">
                  <span>{t('bankTransferPayment.total')}</span>
                  <span>€{finalTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showBankTransferModal && (
        <div className="fixed inset-0 z-[9999]">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-fade-in" onClick={() => setShowBankTransferModal(false)} />

          <div className="absolute inset-0 flex items-center justify-center p-0 md:p-6">
            <div
              className="relative bg-white w-full h-full md:h-auto md:max-w-2xl md:rounded-2xl shadow-2xl animate-slide-up flex flex-col md:max-h-[calc(100vh-48px)] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-gradient-to-r from-gray-900 to-gray-800 px-5 py-4 md:rounded-t-2xl flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-white">{t('bankTransferPayment.title')}</h2>
                    <p className="text-xs text-gray-400">{t('bankTransferPayment.completeOrder')}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowBankTransferModal(false)}
                  className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded-full transition-all"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto overscroll-contain">
                <div className="bg-gradient-to-b from-red-600 to-red-700 px-5 py-6 text-center">
                  <p className="text-red-200 text-xs uppercase tracking-wider mb-1">{t('bankTransferPayment.amount')}</p>
                  <p className="text-4xl font-bold text-white tracking-tight">€{finalTotal.toFixed(2)}</p>
                  <p className="text-red-200 text-xs mt-2">
                    {items.length} {items.length === 1 ? 'item' : 'items'}
                  </p>
                </div>

                <div className="px-5 py-4 space-y-4">
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <label className="text-xs font-medium text-amber-700 uppercase tracking-wider">{t('checkout.paymentReference')}</label>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="font-mono font-bold text-amber-900 text-lg tracking-wide">{orderReference}</span>
                          <button
                            onClick={() => copyToClipboard(orderReference, 'reference')}
                            className="p-1.5 hover:bg-amber-200 rounded-lg transition-all active:scale-95"
                          >
                            {copiedField === 'reference' ? (
                              <Check className="w-4 h-4 text-green-600" />
                            ) : (
                              <Copy className="w-4 h-4 text-amber-600" />
                            )}
                          </button>
                        </div>
                        <p className="text-xs text-amber-600 mt-1">{t('checkout.includeReference')}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                        <div className="min-w-0 flex-1">
                          <label className="text-xs text-gray-500 uppercase tracking-wider">IBAN</label>
                          <p className="font-mono font-semibold text-gray-900 text-sm mt-0.5 truncate">{bankDetails.iban}</p>
                        </div>
                        <button
                          onClick={() => copyToClipboard(bankDetails.iban, 'iban')}
                          className="ml-2 p-2 hover:bg-gray-200 rounded-lg transition-all active:scale-95 flex-shrink-0"
                        >
                          {copiedField === 'iban' ? (
                            <Check className="w-4 h-4 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4 text-gray-500" />
                          )}
                        </button>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                        <div className="min-w-0 flex-1">
                          <label className="text-xs text-gray-500 uppercase tracking-wider">{t('bankTransferPayment.accountName')}</label>
                          <p className="font-semibold text-gray-900 text-sm mt-0.5">{bankDetails.accountName}</p>
                        </div>
                        <button
                          onClick={() => copyToClipboard(bankDetails.accountName, 'accountName')}
                          className="ml-2 p-2 hover:bg-gray-200 rounded-lg transition-all active:scale-95 flex-shrink-0"
                        >
                          {copiedField === 'accountName' ? (
                            <Check className="w-4 h-4 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4 text-gray-500" />
                          )}
                        </button>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                        <div className="min-w-0 flex-1">
                          <label className="text-xs text-gray-500 uppercase tracking-wider">BIC/SWIFT</label>
                          <p className="font-mono font-semibold text-gray-900 text-sm mt-0.5">{bankDetails.bic}</p>
                        </div>
                        <button
                          onClick={() => copyToClipboard(bankDetails.bic, 'bic')}
                          className="ml-2 p-2 hover:bg-gray-200 rounded-lg transition-all active:scale-95 flex-shrink-0"
                        >
                          {copiedField === 'bic' ? (
                            <Check className="w-4 h-4 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4 text-gray-500" />
                          )}
                        </button>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                        <div className="min-w-0 flex-1">
                          <label className="text-xs text-gray-500 uppercase tracking-wider">{t('bankTransferPayment.amount')}</label>
                          <p className="font-bold text-gray-900 text-sm mt-0.5">€{finalTotal.toFixed(2)}</p>
                        </div>
                        <button
                          onClick={() => copyToClipboard(finalTotal.toFixed(2), 'amount')}
                          className="ml-2 p-2 hover:bg-gray-200 rounded-lg transition-all active:scale-95 flex-shrink-0"
                        >
                          {copiedField === 'amount' ? (
                            <Check className="w-4 h-4 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4 text-gray-500" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col items-center justify-center p-4 bg-white border-2 border-dashed border-gray-200 rounded-xl">
                      <BankTransferQR
                        paymentData={{
                          accountName: bankDetails.accountName,
                          iban: bankDetails.iban,
                          bic: bankDetails.bic,
                          amount: finalTotal,
                          reference: orderReference,
                        }}
                      />
                      <p className="text-xs text-gray-400 text-center mt-2">{t('bankTransferPayment.worksWithBankingApps')}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex-shrink-0 px-5 py-4 bg-gray-50 border-t border-gray-200 md:rounded-b-2xl">
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowBankTransferModal(false)}
                    className="flex-1 bg-white text-gray-700 py-3.5 px-4 rounded-xl font-medium border border-gray-300 hover:bg-gray-50 transition-all text-sm active:scale-[0.98]"
                  >
                    {t('bankTransferPayment.cancel')}
                  </button>
                  <button
                    onClick={processing || orderCompleted ? undefined : processOrder}
                    disabled={processing || orderCompleted}
                    className="flex-[2] bg-green-600 text-white py-3.5 px-4 rounded-xl font-semibold hover:bg-green-700 transition-all disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm active:scale-[0.98] shadow-lg shadow-green-600/25"
                  >
                    {processing ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>{t('bankTransferPayment.processing')}</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-5 h-5" />
                        <span>{t('bankTransferPayment.confirmPayment')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
