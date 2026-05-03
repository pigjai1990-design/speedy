-- SPEEDY-MALLSS.COM Database Schema
-- Multi-region cigarette e-commerce platform

-- Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    telegram VARCHAR(50),
    whatsapp VARCHAR(20),
    region VARCHAR(20) NOT NULL CHECK (region IN ('CN', 'EU', 'HK')),
    currency VARCHAR(10) DEFAULT 'CNY',
    language VARCHAR(10) DEFAULT 'zh-CN',
    user_level VARCHAR(20) DEFAULT 'normal' CHECK (user_level IN ('normal', 'vip', 'svip')),
    discount_rate DECIMAL(3,2) DEFAULT 0.00,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- Categories Table (Products)
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name_zh VARCHAR(100) NOT NULL,
    name_en VARCHAR(100) NOT NULL,
    name_zh_hant VARCHAR(100),
    slug VARCHAR(100) UNIQUE NOT NULL,
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true
);

-- Products Table
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name_zh VARCHAR(200) NOT NULL,
    name_en VARCHAR(200) NOT NULL,
    name_zh_hant VARCHAR(200),
    slug VARCHAR(200) UNIQUE NOT NULL,
    category_id INT REFERENCES categories(id),
    brand VARCHAR(100),
    origin VARCHAR(100),
    tar_content VARCHAR(20),
    description_zh TEXT,
    description_en TEXT,
    image_url VARCHAR(500),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Product Prices (Multi-region, Multi-currency)
CREATE TABLE product_prices (
    id SERIAL PRIMARY KEY,
    product_id INT REFERENCES products(id) ON DELETE CASCADE,
    region VARCHAR(20) NOT NULL CHECK (region IN ('CN', 'EU', 'HK')),
    currency VARCHAR(10) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    vip_price DECIMAL(10,2),
    svip_price DECIMAL(10,2),
    unit VARCHAR(20) DEFAULT 'carton',
    UNIQUE(product_id, region)
);

-- News/Articles Table (SEO Content)
CREATE TABLE articles (
    id SERIAL PRIMARY KEY,
    title_zh VARCHAR(300) NOT NULL,
    title_en VARCHAR(300) NOT NULL,
    title_zh_hant VARCHAR(300),
    slug VARCHAR(300) UNIQUE NOT NULL,
    summary_zh TEXT,
    summary_en TEXT,
    content_zh TEXT NOT NULL,
    content_en TEXT NOT NULL,
    content_zh_hant TEXT,
    featured_image VARCHAR(500),
    category VARCHAR(50) NOT NULL,
    tags TEXT[],
    meta_keywords TEXT,
    meta_description TEXT,
    author VARCHAR(100),
    is_published BOOLEAN DEFAULT false,
    published_at TIMESTAMP,
    view_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Article Categories
CREATE TABLE article_categories (
    id SERIAL PRIMARY KEY,
    name_zh VARCHAR(100) NOT NULL,
    name_en VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    sort_order INT DEFAULT 0
);

-- Orders Table
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    user_id INT REFERENCES users(id),
    region VARCHAR(20) NOT NULL,
    currency VARCHAR(10) NOT NULL,
    total_amount DECIMAL(12,2) NOT NULL,
    discount_amount DECIMAL(12,2) DEFAULT 0,
    final_amount DECIMAL(12,2) NOT NULL,
    payment_method VARCHAR(50),
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
    order_status VARCHAR(20) DEFAULT 'pending' CHECK (order_status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
    shipping_address TEXT,
    tracking_number VARCHAR(100),
    tracking_url VARCHAR(500),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Order Items
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INT REFERENCES orders(id) ON DELETE CASCADE,
    product_id INT REFERENCES products(id),
    product_name VARCHAR(200),
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL
);

-- Payment Records
CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    order_id INT REFERENCES orders(id),
    payment_method VARCHAR(50) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(10) NOT NULL,
    transaction_id VARCHAR(200),
    status VARCHAR(20) DEFAULT 'pending',
    payment_data JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin Users
CREATE TABLE admin_users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'editor' CHECK (role IN ('super_admin', 'admin', 'editor')),
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Operation Logs
CREATE TABLE operation_logs (
    id SERIAL PRIMARY KEY,
    admin_id INT REFERENCES admin_users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id INT,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Contact/Support Messages
CREATE TABLE contact_messages (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    name VARCHAR(100),
    email VARCHAR(100),
    telegram VARCHAR(50),
    whatsapp VARCHAR(20),
    subject VARCHAR(200),
    message TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied', 'closed')),
    reply TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    replied_at TIMESTAMP
);

-- Site Settings
CREATE TABLE site_settings (
    id SERIAL PRIMARY KEY,
    key VARCHAR(100) UNIQUE NOT NULL,
    value TEXT,
    type VARCHAR(20) DEFAULT 'string'
);

-- Cart (Session-based, optional for logged-in users)
CREATE TABLE cart_items (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    session_id VARCHAR(100),
    product_id INT REFERENCES products(id),
    quantity INT DEFAULT 1,
    region VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, product_id, region)
);

-- Insert default categories
INSERT INTO categories (name_zh, name_en, name_zh_hant, slug, sort_order) VALUES
('香烟', 'Cigarettes', '香煙', 'cigarettes', 1),
('雪茄', 'Cigars', '雪茄', 'cigars', 2),
('烟丝', 'Tobacco', '煙絲', 'tobacco', 3),
('烟具', 'Accessories', '煙具', 'accessories', 4);

-- Insert article categories
INSERT INTO article_categories (name_zh, name_en, slug, sort_order) VALUES
('品牌故事', 'Brand Stories', 'brand-stories', 1),
('香烟评测', 'Reviews', 'reviews', 2),
('行业资讯', 'Industry News', 'industry-news', 3),
('购买指南', 'Buying Guides', 'buying-guides', 4),
('烟草文化', 'Tobacco Culture', 'tobacco-culture', 5);

-- Insert default admin
INSERT INTO admin_users (username, password_hash, role) VALUES
('admin', '$2b$10$YourHashedPasswordHere', 'super_admin');
