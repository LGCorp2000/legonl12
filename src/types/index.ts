export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  stock_quantity: number;
  images: string[];
  theme_id: string;
  theme?: string;
  age_range: string;
  piece_count: number;
  is_featured: boolean;
  discount_percentage?: number;
  original_price?: number;
  created_at: string;
  name_nl?: string;
  description_nl?: string;
  theme_nl?: string;
  name_de?: string;
  description_de?: string;
  theme_de?: string;
  name_fr?: string;
  description_fr?: string;
  theme_fr?: string;
}

export interface Theme {
  id: string;
  name: string;
  slug: string;
}

export interface AgeRange {
  id: string;
  label: string;
  label_nl?: string;
  label_de?: string;
  label_fr?: string;
  min_age: number;
  sort_order: number;
}

export interface Order {
  id: string;
  user_id: string;
  order_number?: string;
  total_amount: number;
  status: string;
  payment_method?: string;
  customer_name?: string;
  customer_email?: string;
  shipping_address?: string;
  shipping_city?: string;
  shipping_postal_code?: string;
  shipping_country?: string;
  created_at: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price_at_purchase: number;
  product_name?: string;
  product?: Product;
}

export interface CartItem {
  id: string;
  sku: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}
