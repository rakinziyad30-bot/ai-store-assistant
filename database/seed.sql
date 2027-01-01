USE ai_store_assistant;

INSERT INTO categories (name, slug, description) VALUES
('Audio & Headphones', 'audio-headphones', 'Wireless headphones, earbuds, and studio audio gear.'),
('Keyboards & Mice', 'keyboards-mice', 'Mechanical keyboards, ergonomic mice, and desk accessories.'),
('Monitors & Displays', 'monitors-displays', '4K productivity monitors and ultrawide displays.'),
('Workspace & Ergonomics', 'workspace-ergonomics', 'Standing desks, monitor arms, and task lighting.')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO products (category_id, name, slug, sku, description, price, stock, image_url, is_active) VALUES
(1, 'AeroSound Pro ANC Headphones', 'aerosound-pro-anc-headphones', 'AUD-001', 'Over-ear wireless headphones with adaptive active noise cancellation, 40-hour battery life, and multipoint Bluetooth 5.3.', 249.99, 28, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80', TRUE),
(1, 'PulseBuds Studio TWS', 'pulsebuds-studio-tws', 'AUD-002', 'Compact true wireless earbuds with lossless codec support, IPX5 water resistance, and wireless charging case.', 129.00, 45, 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&q=80', TRUE),
(1, 'ClarityMic USB-C Condenser', 'claritymic-usbc-condenser', 'AUD-003', 'Cardioid USB-C condenser microphone engineered for crisp voice calls, podcasts, and remote meetings.', 89.50, 19, 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=600&q=80', TRUE),
(2, 'KeyCraft 75% Mechanical Keyboard', 'keycraft-75-mechanical-keyboard', 'KEY-001', 'Gasket-mounted 75% mechanical keyboard with hot-swappable tactile switches, PBT keycaps, and tri-mode wireless.', 159.00, 22, 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80', TRUE),
(2, 'GlideMaster Ergonomic Mouse', 'glidemaster-ergonomic-mouse', 'KEY-002', 'Sculpted wireless mouse with 8000 DPI sensor, quiet magnetic scroll wheel, and USB-C fast charging.', 79.99, 54, 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80', TRUE),
(2, 'Numpad Pro Wireless', 'numpad-pro-wireless', 'KEY-003', 'Aluminum wireless mechanical numpad with programmable macro layer for spreadsheets and finance workflows.', 49.00, 31, 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=600&q=80', TRUE),
(3, 'VisionUltra 27" 4K IPS Monitor', 'visionultra-27-4k-ips-monitor', 'MON-001', '27-inch 4K UHD IPS display with 99% sRGB coverage, 90W USB-C power delivery, and height-adjustable stand.', 429.00, 14, 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&q=80', TRUE),
(3, 'WideView 34" Curved Ultrawide', 'wideview-34-curved-ultrawide', 'MON-002', '34-inch WQHD 144Hz curved ultrawide monitor built for multitasking, coding, and side-by-side windows.', 599.00, 9, 'https://images.unsplash.com/photo-1586210579191-33b45e38fa2c?w=600&q=80', TRUE),
(3, 'DeskHub 14" Portable Monitor', 'deskhub-14-portable-monitor', 'MON-003', 'Ultra-slim 14-inch Full HD USB-C portable display with magnetic smart cover for travel and hybrid work.', 199.00, 17, 'https://images.unsplash.com/photo-1547119957-637f8679db1e?w=600&q=80', TRUE),
(4, 'LiftDesk Dual-Motor Frame', 'liftdesk-dual-motor-frame', 'ERG-001', 'Quiet dual-motor standing desk frame with 4 memory height presets and anti-collision sensor.', 349.00, 11, 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&q=80', TRUE),
(4, 'HaloBar Monitor Light Bar', 'halobar-monitor-light-bar', 'ERG-002', 'Asymmetric LED monitor light bar with wireless dimmer puck, zero screen glare, and stepless color temperature.', 64.00, 38, 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=600&q=80', TRUE),
(4, 'FlexArm Heavy-Duty Monitor Mount', 'flexarm-heavy-duty-monitor-mount', 'ERG-003', 'Gas-spring single monitor arm supporting displays up to 34 inches with integrated cable management.', 84.99, 25, 'https://images.unsplash.com/photo-1593062096033-9a26b09da705?w=600&q=80', TRUE)
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO store_settings (store_name, tagline, description, contact_email, contact_phone, support_hours, currency)
VALUES (
  'NovaDesk Gear',
  'Precision workspace hardware for modern builders',
  'NovaDesk Gear curates ergonomic peripherals, studio audio, and high-resolution displays designed for remote engineers, creators, and teams.',
  'support@novadeskgear.example',
  '+1 (555) 234-8910',
  'Mon–Fri, 9:00 AM – 6:00 PM EST',
  'USD'
);

INSERT INTO store_policies (title, slug, content) VALUES
('Shipping Policy', 'shipping-policy', 'Orders placed before 2:00 PM EST ship the same business day. Free standard shipping is included on orders over $75 within the continental US. Express 2-day shipping is available at checkout.'),
('Return & Refund Policy', 'return-refund-policy', 'We offer a 30-day hassle-free return window on all unused items in original packaging. Defective items are replaced free of charge with prepaid return labels.'),
('Warranty Policy', 'warranty-policy', 'All NovaDesk Gear hardware includes a 2-year limited manufacturer warranty covering hardware defects and battery degradation below 80%.')
ON DUPLICATE KEY UPDATE content = VALUES(content);

INSERT INTO faqs (question, answer, category, sort_order) VALUES
('How long does shipping take?', 'Standard shipping takes 3–5 business days. Express shipping delivers within 2 business days.', 'Shipping', 1),
('Do you offer international shipping?', 'Yes, we ship to Canada, the UK, EU, and select APAC countries. Duties and taxes are calculated at checkout.', 'Shipping', 2),
('What is covered under the 2-year warranty?', 'Manufacturing defects, switch failures, dead pixels (3+), and battery issues are covered for 24 months from delivery.', 'Warranty', 3),
('Can I return an item if I do not like it?', 'Yes, you can return any item within 30 days of delivery as long as it is in like-new condition with original packaging.', 'Returns', 4)
ON DUPLICATE KEY UPDATE answer = VALUES(answer);
