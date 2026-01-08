-- Create Database
CREATE DATABASE IF NOT EXISTS kaydatabase;
USE kaydatabase;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admins Table
CREATE TABLE IF NOT EXISTS admins (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert 5 Admin Accounts
INSERT INTO admins (username, email, password) VALUES 
('admin1', 'admin1@example.com', '$2a$10$UacR6HKo6NkS9AP/A57b.uV1pOwEr4nKITd4m7WM4j60F4nvv7OFK'),
('admin2', 'admin2@example.com', '$2a$10$UacR6HKo6NkS9AP/A57b.uV1pOwEr4nKITd4m7WM4j60F4nvv7OFK'),
('admin3', 'admin3@example.com', '$2a$10$UacR6HKo6NkS9AP/A57b.uV1pOwEr4nKITd4m7WM4j60F4nvv7OFK'),
('admin4', 'admin4@example.com', '$2a$10$UacR6HKo6NkS9AP/A57b.uV1pOwEr4nKITd4m7WM4j60F4nvv7OFK'),
('admin5', 'admin5@example.com', '$2a$10$UacR6HKo6NkS9AP/A57b.uV1pOwEr4nKITd4m7WM4j60F4nvv7OFK');

-- Provinces Table
CREATE TABLE IF NOT EXISTS provinces (
    province_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

-- Buses Table
CREATE TABLE IF NOT EXISTS buses (
    bus_id INT AUTO_INCREMENT PRIMARY KEY,
    bus_number VARCHAR(20) NOT NULL UNIQUE,
    operator VARCHAR(100) NOT NULL,
    total_seats INT NOT NULL,
    type VARCHAR(50) -- e.g., VIP, Standard
);

-- Routes Table
CREATE TABLE IF NOT EXISTS routes (
    route_id INT AUTO_INCREMENT PRIMARY KEY,
    origin_id INT NOT NULL,
    destination_id INT NOT NULL,
    distance_km DECIMAL(10, 2),
    duration_hours DECIMAL(5, 2),
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (origin_id) REFERENCES provinces(province_id),
    FOREIGN KEY (destination_id) REFERENCES provinces(province_id)
);

-- Schedules Table
CREATE TABLE IF NOT EXISTS schedules (
    schedule_id INT AUTO_INCREMENT PRIMARY KEY,
    route_id INT NOT NULL,
    bus_id INT NOT NULL,
    departure_time DATETIME NOT NULL,
    arrival_time DATETIME NOT NULL,
    FOREIGN KEY (route_id) REFERENCES routes(route_id),
    FOREIGN KEY (bus_id) REFERENCES buses(bus_id)
);

-- Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
    booking_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    schedule_id INT NOT NULL,
    seat_number INT NOT NULL,
    booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (schedule_id) REFERENCES schedules(schedule_id)
);

-- Payments Table
CREATE TABLE IF NOT EXISTS payments (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method ENUM('promptpay', 'credit_card') NOT NULL,
    payment_status ENUM('pending', 'paid', 'failed') DEFAULT 'pending',
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id)
);

-- Insert 77 Provinces (Sample list, truncated for brevity but covering major ones + logic to add more if needed)
INSERT INTO provinces (name) VALUES 
('Bangkok'), ('Samut Prakan'), ('Nonthaburi'), ('Pathum Thani'), ('Phra Nakhon Si Ayutthaya'), ('Ang Thong'), ('Lopburi'), ('Sing Buri'), ('Chai Nat'), ('Saraburi'),
('Chonburi'), ('Rayong'), ('Chanthaburi'), ('Trat'), ('Chachoengsao'), ('Prachinburi'), ('Nakhon Nayok'), ('Sa Kaeo'),
('Nakhon Ratchasima'), ('Buriram'), ('Surin'), ('Sisaket'), ('Ubon Ratchathani'), ('Yasothon'), ('Chaiyaphum'), ('Amnat Charoen'), ('Bueng Kan'), ('Nong Bua Lamphu'), ('Khon Kaen'), ('Udon Thani'), ('Loei'), ('Nong Khai'), ('Maha Sarakham'), ('Roi Et'), ('Kalasin'), ('Sakon Nakhon'), ('Nakhon Phanom'), ('Mukdahan'),
('Chiang Mai'), ('Lamphun'), ('Lampang'), ('Uttaradit'), ('Phrae'), ('Nan'), ('Phayao'), ('Chiang Rai'), ('Mae Hong Son'),
('Nakhon Sawan'), ('Uthai Thani'), ('Kamphaeng Phet'), ('Tak'), ('Sukhothai'), ('Phitsanulok'), ('Phichit'), ('Phetchabun'),
('Ratchaburi'), ('Kanchanaburi'), ('Suphan Buri'), ('Nakhon Pathom'), ('Samut Sakhon'), ('Samut Songkhram'), ('Phetchaburi'), ('Prachuap Khiri Khan'),
('Nakhon Si Thammarat'), ('Krabi'), ('Phang Nga'), ('Phuket'), ('Surat Thani'), ('Ranong'), ('Chumphon'), ('Songkhla'), ('Satun'), ('Trang'), ('Phatthalung'), ('Pattani'), ('Yala'), ('Narathiwat');
