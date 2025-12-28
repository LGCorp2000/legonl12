import { useState, useEffect, useCallback } from 'react';
import { ShoppingBag, MapPin, Clock, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';

const NOTIFICATIONS_ENABLED = import.meta.env.VITE_ENABLE_PURCHASE_NOTIFICATIONS !== 'false';

interface PurchaseNotification {
  customerName: string;
  city: string;
  productName: string;
  productImage?: string;
  timeAgo: string;
  uniqueKey: string;
}

const DUTCH_MALE_NAMES = [
  'Daan', 'Sem', 'Lucas', 'Milan', 'Levi', 'Luuk', 'Bram', 'Finn', 'Jesse', 'Lars',
  'Thomas', 'Max', 'Tim', 'Thijs', 'Ruben', 'Julian', 'Stijn', 'Sven', 'Mike', 'Nick',
  'Rick', 'Kevin', 'Wesley', 'Jasper', 'Niels', 'Jelle', 'Bart', 'Koen', 'Jeroen', 'Matthijs'
];

const DUTCH_FEMALE_NAMES = [
  'Emma', 'Sophie', 'Julia', 'Lisa', 'Anna', 'Lotte', 'Saar', 'Eva', 'Tess', 'Fleur',
  'Lynn', 'Isa', 'Noa', 'Mila', 'Liv', 'Sara', 'Nina', 'Luna', 'Fenna', 'Noor',
  'Laura', 'Anne', 'Anouk', 'Charlotte', 'Iris', 'Maja', 'Roos', 'Amber', 'Sofie', 'Femke'
];

const DUTCH_SURNAMES = [
  'de Jong', 'Jansen', 'de Vries', 'van den Berg', 'van Dijk', 'Bakker', 'Janssen', 'Visser',
  'Smit', 'Meijer', 'de Boer', 'Mulder', 'de Groot', 'Bos', 'Vos', 'Peters', 'Hendriks',
  'van Leeuwen', 'Dekker', 'Brouwer', 'de Wit', 'Dijkstra', 'Smits', 'de Graaf', 'van der Meer',
  'van der Linden', 'Kok', 'Jacobs', 'de Haan', 'Vermeulen'
];

const NL_BE_CITIES = [
  'Amsterdam', 'Rotterdam', 'Den Haag', 'Utrecht', 'Eindhoven', 'Groningen', 'Tilburg', 'Almere',
  'Breda', 'Nijmegen', 'Arnhem', 'Haarlem', 'Enschede', 'Apeldoorn', 'Maastricht', 'Leiden',
  'Dordrecht', 'Zoetermeer', 'Zwolle', 'Deventer', 'Delft', 'Alkmaar', 'Amersfoort', 'Leeuwarden',
  'Brussel', 'Antwerpen', 'Gent', 'Charleroi', 'Luik', 'Brugge', 'Namen', 'Leuven',
  'Mechelen', 'Aalst', 'Hasselt', 'Kortrijk', 'Oostende', 'Genk', 'Turnhout', 'Roeselare',
  's-Hertogenbosch', 'Venlo', 'Helmond', 'Oss', 'Zaanstad', 'Emmen', 'Purmerend', 'Schiedam'
];

const SHOWN_NOTIFICATIONS_KEY = 'lego_shown_notifications';
const MAX_STORED_NOTIFICATIONS = 200;

const getShownNotifications = (): Set<string> => {
  try {
    const stored = localStorage.getItem(SHOWN_NOTIFICATIONS_KEY);
    return stored ? new Set(JSON.parse(stored)) : new Set();
  } catch {
    return new Set();
  }
};

const addShownNotification = (key: string) => {
  try {
    const shown = getShownNotifications();
    shown.add(key);

    const shownArray = Array.from(shown);
    if (shownArray.length > MAX_STORED_NOTIFICATIONS) {
      shownArray.splice(0, shownArray.length - MAX_STORED_NOTIFICATIONS);
    }

    localStorage.setItem(SHOWN_NOTIFICATIONS_KEY, JSON.stringify(shownArray));
  } catch {
  }
};

const generateUniqueDutchName = (shownKeys: Set<string>): { name: string; city: string; key: string } | null => {
  const allNames = [...DUTCH_MALE_NAMES, ...DUTCH_FEMALE_NAMES];
  const maxAttempts = 100;

  for (let i = 0; i < maxAttempts; i++) {
    const firstName = allNames[Math.floor(Math.random() * allNames.length)];
    const surname = DUTCH_SURNAMES[Math.floor(Math.random() * DUTCH_SURNAMES.length)];
    const city = NL_BE_CITIES[Math.floor(Math.random() * NL_BE_CITIES.length)];
    const name = `${firstName} ${surname.charAt(0)}.`;
    const key = `${name}|${city}`;

    if (!shownKeys.has(key)) {
      return { name, city, key };
    }
  }

  return null;
};

const getTimeAgo = (minutes: number): string => {
  if (minutes < 1) return 'zojuist';
  if (minutes === 1) return '1 minuut geleden';
  if (minutes < 60) return `${minutes} minuten geleden`;
  const hours = Math.floor(minutes / 60);
  if (hours === 1) return '1 uur geleden';
  return `${hours} uur geleden`;
};

export function LivePurchaseNotification() {
  const [notification, setNotification] = useState<PurchaseNotification | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  const fetchRecentOrder = useCallback(async () => {
    if (!NOTIFICATIONS_ENABLED) return;

    try {
      const shownKeys = getShownNotifications();

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Timeout')), 5000)
      );

      const ordersPromise = supabase
        .from('orders')
        .select(`
          id,
          customer_name,
          shipping_city,
          created_at,
          order_items (
            product_name,
            quantity,
            products (
              images
            )
          )
        `)
        .in('status', ['completed', 'processing', 'pending'])
        .gte('created_at', new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false })
        .limit(15);

      const { data: orders } = await Promise.race([ordersPromise, timeoutPromise]) as any;

      if (orders && orders.length > 0) {
        for (const order of orders) {
          const orderItems = order.order_items as any[];
          if (!orderItems || orderItems.length === 0) continue;

          const timeDiff = Date.now() - new Date(order.created_at).getTime();
          const minutesAgo = Math.floor(timeDiff / 60000);

          let displayName = '';
          let displayCity = '';
          let uniqueKey = '';

          if (order.customer_name && order.shipping_city) {
            const firstName = order.customer_name.split(' ')[0];
            const lastInitial = order.customer_name.split(' ')[1]?.charAt(0) || '';
            displayName = `${firstName} ${lastInitial}.`;
            displayCity = order.shipping_city;
            uniqueKey = `${displayName}|${displayCity}`;
          } else {
            const generated = generateUniqueDutchName(shownKeys);
            if (!generated) continue;
            displayName = generated.name;
            displayCity = generated.city;
            uniqueKey = generated.key;
          }

          if (shownKeys.has(uniqueKey)) continue;

          const productData = orderItems[0].products as any;
          const productImage = productData?.images?.[0];

          let displayProductName = orderItems[0].product_name;
          if (orderItems.length > 1) {
            displayProductName = `${orderItems[0].product_name} + ${orderItems.length - 1} andere`;
          } else if (orderItems[0].quantity > 1) {
            displayProductName = `${orderItems[0].quantity}x ${orderItems[0].product_name}`;
          }

          addShownNotification(uniqueKey);
          setNotification({
            customerName: displayName,
            city: displayCity,
            productName: displayProductName,
            productImage,
            timeAgo: getTimeAgo(Math.min(minutesAgo, 180)),
            uniqueKey
          });
          return;
        }
      }

      const generated = generateUniqueDutchName(shownKeys);
      if (generated) {
        const productsPromise = supabase
          .from('products')
          .select('name, images')
          .gt('stock_quantity', 0)
          .limit(10);

        const { data: randomProducts } = await Promise.race([productsPromise, timeoutPromise]) as any;

        const randomProduct = randomProducts?.[Math.floor(Math.random() * (randomProducts?.length || 1))];

        addShownNotification(generated.key);
        setNotification({
          customerName: generated.name,
          city: generated.city,
          productName: randomProduct?.name || 'LEGO set',
          productImage: randomProduct?.images?.[0],
          timeAgo: getTimeAgo(Math.floor(Math.random() * 120) + 5),
          uniqueKey: generated.key
        });
      }
    } catch (error) {
      // Silently fail
    }
  }, []);

  useEffect(() => {
    if (!NOTIFICATIONS_ENABLED) return;

    const showNotification = () => {
      fetchRecentOrder();
      setIsVisible(true);

      setTimeout(() => {
        setIsVisible(false);
      }, 7000);
    };

    const initialDelay = Math.random() * 10000 + 10000;
    const initialTimer = setTimeout(showNotification, initialDelay);

    const interval = setInterval(() => {
      showNotification();
    }, Math.random() * 60000 + 120000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [fetchRecentOrder]);

  if (!notification || !NOTIFICATIONS_ENABLED) return null;

  return (
    <div
      className={`fixed bottom-6 left-6 z-50 max-w-sm transform transition-all duration-700 ${
        isVisible ? 'translate-x-0 opacity-100 scale-100' : '-translate-x-full opacity-0 scale-95'
      }`}
    >
      <div className="relative bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-2xl border border-gray-200/50 overflow-hidden backdrop-blur-sm">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-400 via-emerald-500 to-green-600"></div>

        <div className="absolute top-2 right-2 w-16 h-16 bg-green-500/5 rounded-full blur-2xl"></div>
        <div className="absolute bottom-2 left-2 w-20 h-20 bg-emerald-500/5 rounded-full blur-2xl"></div>

        <div className="relative p-4 flex items-start gap-3">
          {notification.productImage ? (
            <div className="flex-shrink-0 w-14 h-14 rounded-xl overflow-hidden bg-gray-100 shadow-lg ring-2 ring-white">
              <img
                src={notification.productImage}
                alt={notification.productName}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="flex-shrink-0 w-14 h-14 bg-gradient-to-br from-green-500 via-emerald-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg ring-2 ring-white relative">
              <div className="absolute inset-0 bg-white/20 rounded-xl animate-pulse"></div>
              <ShoppingBag className="w-7 h-7 text-white relative z-10" strokeWidth={2.5} />
              <Sparkles className="w-3 h-3 text-yellow-300 absolute top-1 right-1 animate-pulse" />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-1.5">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-lg shadow-green-500/50"></div>
              <p className="text-sm font-bold text-gray-900 tracking-tight">
                Zojuist gekocht!
              </p>
            </div>

            <p className="text-sm font-semibold text-gray-800 mb-1 flex items-center gap-1.5">
              <span className="truncate">{notification.customerName}</span>
              <MapPin className="w-3 h-3 text-gray-400 flex-shrink-0" />
              <span className="text-gray-600 font-medium truncate">{notification.city}</span>
            </p>

            <p className="text-xs text-gray-600 truncate mb-1.5 leading-relaxed">
              <span className="font-semibold text-gray-800">{notification.productName}</span>
            </p>

            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Clock className="w-3 h-3" />
              <span>{notification.timeAgo}</span>
            </div>
          </div>

          <button
            onClick={() => setIsVisible(false)}
            className="flex-shrink-0 p-1.5 hover:bg-gray-100 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95 group"
            aria-label="Sluiten"
          >
            <div className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors">×</div>
          </button>
        </div>
      </div>
    </div>
  );
}
