CREATE DATABASE IF NOT EXISTS fixmy CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE fixmy;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(20) NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer','provider','admin') NOT NULL DEFAULT 'customer',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(110) NOT NULL UNIQUE,
  description VARCHAR(500) NOT NULL,
  icon VARCHAR(12) NOT NULL,
  starting_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  service_id INT NOT NULL,
  customer_name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  address VARCHAR(500) NOT NULL,
  preferred_date DATE NOT NULL,
  preferred_time VARCHAR(30) NOT NULL,
  notes TEXT NULL,
  status ENUM('requested','confirmed','in_progress','completed','cancelled') NOT NULL DEFAULT 'requested',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_booking_customer FOREIGN KEY (customer_id) REFERENCES users(id),
  CONSTRAINT fk_booking_service FOREIGN KEY (service_id) REFERENCES services(id),
  INDEX idx_booking_customer_created (customer_id, created_at),
  INDEX idx_booking_status_date (status, preferred_date)
);

INSERT IGNORE INTO services (name, slug, description, icon, starting_price) VALUES
('Electrical', 'electrical', 'Wiring, switches, fans and electrical repairs.', '⚡', 199.00),
('Plumbing', 'plumbing', 'Leaks, taps, pipes and bathroom repairs.', '🚿', 199.00),
('Appliance repair', 'appliance-repair', 'Reliable help for everyday home appliances.', '🧰', 299.00),
('Home cleaning', 'home-cleaning', 'Deep cleaning and regular home care.', '✨', 499.00),
('Carpentry', 'carpentry', 'Furniture assembly, doors and woodwork.', '🪚', 249.00),
('Painting', 'painting', 'Fresh coats, touch-ups and wall finishing.', '🖌️', 999.00);
