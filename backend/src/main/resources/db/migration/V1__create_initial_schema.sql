CREATE TABLE workspaces (
    id UUID PRIMARY KEY,
    business_name VARCHAR(160) NOT NULL,
    business_phone VARCHAR(40),
    instagram_username VARCHAR(80),
    default_city VARCHAR(120),
    default_message_signature VARCHAR(300),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE users (
    id UUID PRIMARY KEY,
    workspace_id UUID NOT NULL REFERENCES workspaces(id),
    full_name VARCHAR(160) NOT NULL,
    email VARCHAR(180) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX idx_users_workspace_id ON users(workspace_id);

CREATE TABLE customers (
    id UUID PRIMARY KEY,
    workspace_id UUID NOT NULL REFERENCES workspaces(id),
    full_name VARCHAR(160) NOT NULL,
    phone_number VARCHAR(40),
    instagram_username VARCHAR(80),
    address VARCHAR(500),
    city VARCHAR(120),
    district VARCHAR(120),
    notes VARCHAR(1000),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    archived_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_customers_workspace_archived ON customers(workspace_id, archived_at);
CREATE INDEX idx_customers_workspace_phone ON customers(workspace_id, phone_number);

CREATE TABLE orders (
    id UUID PRIMARY KEY,
    workspace_id UUID NOT NULL REFERENCES workspaces(id),
    customer_id UUID NOT NULL REFERENCES customers(id),
    order_code VARCHAR(40) NOT NULL,
    title VARCHAR(180) NOT NULL,
    description VARCHAR(1000),
    total_amount NUMERIC(12, 2),
    currency VARCHAR(3) NOT NULL DEFAULT 'TRY',
    status VARCHAR(40) NOT NULL,
    payment_status VARCHAR(40) NOT NULL,
    payment_note VARCHAR(1000),
    delivery_method VARCHAR(40) NOT NULL,
    delivery_address VARCHAR(500),
    delivery_note VARCHAR(1000),
    internal_note VARCHAR(1000),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    archived_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT uk_orders_workspace_order_code UNIQUE (workspace_id, order_code)
);

CREATE INDEX idx_orders_workspace_archived ON orders(workspace_id, archived_at);
CREATE INDEX idx_orders_workspace_status ON orders(workspace_id, status);
CREATE INDEX idx_orders_workspace_payment_status ON orders(workspace_id, payment_status);
CREATE INDEX idx_orders_customer_id ON orders(customer_id);

CREATE TABLE message_templates (
    id UUID PRIMARY KEY,
    workspace_id UUID NOT NULL REFERENCES workspaces(id),
    name VARCHAR(140) NOT NULL,
    category VARCHAR(40) NOT NULL,
    body VARCHAR(2000) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX idx_templates_workspace_id ON message_templates(workspace_id);
