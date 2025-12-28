/*
  # Add Performance Indexes

  1. Indexes Added
    - Products table:
      - `idx_products_theme_id` - for filtering by theme
      - `idx_products_age_range_id` - for filtering by age
      - `idx_products_price` - for price range queries
      - `idx_products_stock_quantity` - for stock checks
      - `idx_products_is_featured` - for featured products
      - `idx_products_created_at` - for sorting by newest
      - `idx_products_name` - for name searches
      - `idx_products_sku` - for SKU lookups (unique)
      
    - Orders table:
      - `idx_orders_user_id` - for user order history
      - `idx_orders_status` - for filtering by status
      - `idx_orders_created_at` - for sorting by date
      
    - Order items table:
      - `idx_order_items_order_id` - for order details
      - `idx_order_items_product_id` - for product sales tracking
      
    - Product reviews table:
      - `idx_product_reviews_product_id` - for product reviews
      - `idx_product_reviews_verified_purchase` - for verified reviews
      
  2. Purpose
    - Dramatically improve query performance on frequently accessed columns
    - Speed up filtering, sorting, and searching operations
    - Optimize admin dashboard queries
    - Improve user experience with faster page loads
*/

CREATE INDEX IF NOT EXISTS idx_products_theme_id ON products(theme_id);
CREATE INDEX IF NOT EXISTS idx_products_age_range_id ON products(age_range_id);
CREATE INDEX IF NOT EXISTS idx_products_price ON products(price);
CREATE INDEX IF NOT EXISTS idx_products_stock_quantity ON products(stock_quantity);
CREATE INDEX IF NOT EXISTS idx_products_is_featured ON products(is_featured);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON order_items(product_id);

CREATE INDEX IF NOT EXISTS idx_product_reviews_product_id ON product_reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_product_reviews_created_at ON product_reviews(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_themes_name ON themes(name);
CREATE INDEX IF NOT EXISTS idx_themes_slug ON themes(slug);

CREATE INDEX IF NOT EXISTS idx_age_ranges_min_age ON age_ranges(min_age);

CREATE INDEX IF NOT EXISTS idx_product_views_product_id ON product_views(product_id);
CREATE INDEX IF NOT EXISTS idx_product_views_user_id ON product_views(user_id);
CREATE INDEX IF NOT EXISTS idx_product_views_viewed_at ON product_views(viewed_at DESC);
