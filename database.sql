-- Catch & Grill database setup
-- Run this file with a MySQL account that can create databases and tables.
-- The statements are safe to run again: existing seed dishes are left as-is.

CREATE DATABASE IF NOT EXISTS foodhub
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE foodhub;

CREATE TABLE IF NOT EXISTS dishes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(60) NOT NULL,
  description VARCHAR(255) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_dishes_name (name),
  CONSTRAINT chk_dishes_price_nonnegative CHECK (price >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  customer_name VARCHAR(120) NOT NULL,
  total DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  status ENUM('pending', 'delivered') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT chk_orders_total_nonnegative CHECK (total >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id BIGINT UNSIGNED NOT NULL,
  dish_id INT UNSIGNED NULL,
  dish_name VARCHAR(100) NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  quantity SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  KEY ix_order_items_order_id (order_id),
  KEY ix_order_items_dish_id (dish_id),
  CONSTRAINT fk_order_items_order
    FOREIGN KEY (order_id) REFERENCES orders (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_order_items_dish
    FOREIGN KEY (dish_id) REFERENCES dishes (id)
    ON DELETE SET NULL,
  CONSTRAINT chk_order_items_unit_price_nonnegative CHECK (unit_price >= 0),
  CONSTRAINT chk_order_items_quantity_positive CHECK (quantity > 0)
) ENGINE=InnoDB;

-- Keep a dish name and price snapshot on each order item so past orders stay
-- readable and accurate if a dish is later renamed, repriced, or deleted.
INSERT IGNORE INTO dishes (name, category, description, price, is_available) VALUES
  ('Fish Fry', 'Fried Seafood', 'Crispy seasoned fish served with lemon.', 850.00, TRUE),
  ('Fish and Chips', 'Fried Seafood', 'Golden fried fish with seasoned chips.', 1250.00, TRUE),
  ('Fish Tikka', 'Grilled Seafood', 'Chargrilled fish marinated with herbs and spices.', 950.00, TRUE),
  ('Grilled Prawns', 'Grilled Seafood', 'Juicy prawns grilled with garlic and lemon.', 1850.00, TRUE),
  ('Prawn Biryani', 'Seafood Rice', 'Fragrant spiced rice cooked with prawns.', 1450.00, TRUE),
  ('Seafood Fried Rice', 'Seafood Rice', 'Wok-fried rice with prawns and mixed seafood.', 1250.00, TRUE),
  ('Seafood Platter', 'Seafood Specials', 'A sharing platter of grilled and fried seafood.', 2950.00, TRUE),
  ('Crispy Calamari', 'Seafood Specials', 'Lightly battered calamari with house dip.', 1150.00, TRUE);
