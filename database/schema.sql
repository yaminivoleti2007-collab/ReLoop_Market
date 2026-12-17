
CREATE DATABASE IF NOT EXISTS reloop_market;
USE reloop_market;

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Business Profiles
CREATE TABLE IF NOT EXISTS business_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    organization_name VARCHAR(150) NOT NULL,
    business_type VARCHAR(100),
    verification_status VARCHAR(30) DEFAULT 'PENDING',
    service_area VARCHAR(255),
    CONSTRAINT fk_business_user
        FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 3. Material Listings
CREATE TABLE IF NOT EXISTS material_listings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    supplier_id BIGINT NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    composition VARCHAR(150),
    dimensions VARCHAR(150),
    quantity DECIMAL(12,2) NOT NULL,
    unit VARCHAR(30) NOT NULL,
    condition_grade VARCHAR(30) NOT NULL,
    location VARCHAR(255) NOT NULL,
    status VARCHAR(30) DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_positive_quantity CHECK (quantity > 0),
    CONSTRAINT fk_listing_supplier
        FOREIGN KEY (supplier_id) REFERENCES users(id)
);

-- 4. Listing Images
CREATE TABLE IF NOT EXISTS listing_images (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    listing_id BIGINT NOT NULL,
    file_url VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_image_listing
        FOREIGN KEY (listing_id) REFERENCES material_listings(id)
);

-- 5. Exchange Requests
CREATE TABLE IF NOT EXISTS exchange_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    listing_id BIGINT NOT NULL,
    buyer_id BIGINT NOT NULL,
    requested_qty DECIMAL(12,2) NOT NULL,
    proposed_terms TEXT,
    status VARCHAR(30) DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_positive_requested_qty CHECK (requested_qty > 0),
    CONSTRAINT fk_request_listing
        FOREIGN KEY (listing_id) REFERENCES material_listings(id),
    CONSTRAINT fk_request_buyer
        FOREIGN KEY (buyer_id) REFERENCES users(id)
);

-- 6. Exchanges
CREATE TABLE IF NOT EXISTS exchanges (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT NOT NULL UNIQUE,
    agreed_qty DECIMAL(12,2) NOT NULL,
    pickup_slot DATETIME,
    status VARCHAR(30) DEFAULT 'SCHEDULED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_positive_agreed_qty CHECK (agreed_qty > 0),
    CONSTRAINT fk_exchange_request
        FOREIGN KEY (request_id) REFERENCES exchange_requests(id)
);

-- 7. Handover Proofs
CREATE TABLE IF NOT EXISTS handover_proofs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    exchange_id BIGINT NOT NULL UNIQUE,
    supplier_qty DECIMAL(12,2),
    buyer_qty DECIMAL(12,2),
    proof_url VARCHAR(500),
    confirmed_at TIMESTAMP NULL,
    CONSTRAINT fk_handover_exchange
        FOREIGN KEY (exchange_id) REFERENCES exchanges(id)
);

-- 8. Listing Flags
CREATE TABLE IF NOT EXISTS listing_flags (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    listing_id BIGINT NOT NULL,
    reporter_id BIGINT NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(30) DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_flag_listing
        FOREIGN KEY (listing_id) REFERENCES material_listings(id),
    CONSTRAINT fk_flag_reporter
        FOREIGN KEY (reporter_id) REFERENCES users(id)
);
