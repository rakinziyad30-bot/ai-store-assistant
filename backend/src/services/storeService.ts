import { RowDataPacket } from 'mysql2/promise';
import { pool } from '../db/pool';

export interface ProductQueryParams {
  page: number;
  limit: number;
  search?: string;
  category?: string;
  min_price?: number;
  max_price?: number;
  in_stock?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'name_asc';
}

const SORT_MAP: Record<NonNullable<ProductQueryParams['sort']>, string> = {
  newest: 'p.created_at DESC, p.id ASC',
  price_asc: 'p.price ASC, p.id ASC',
  price_desc: 'p.price DESC, p.id ASC',
  name_asc: 'p.name ASC, p.id ASC',
};

export async function getProducts(params: ProductQueryParams) {
  const { page, limit, search, category, min_price, max_price, in_stock, sort = 'newest' } = params;
  const offset = (page - 1) * limit;

  const conditions: string[] = ['p.is_active = TRUE'];
  const values: (string | number)[] = [];

  if (search) {
    conditions.push('(p.name LIKE ? OR p.description LIKE ? OR p.sku LIKE ?)');
    const pattern = `%${search}%`;
    values.push(pattern, pattern, pattern);
  }

  if (category) {
    conditions.push('c.slug = ?');
    values.push(category);
  }

  if (typeof min_price === 'number') {
    conditions.push('p.price >= ?');
    values.push(min_price);
  }

  if (typeof max_price === 'number') {
    conditions.push('p.price <= ?');
    values.push(max_price);
  }

  if (in_stock) {
    conditions.push('p.stock > 0');
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;
  const orderBy = SORT_MAP[sort] ?? SORT_MAP.newest;

  const [countRows] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS total
     FROM products p
     INNER JOIN categories c ON p.category_id = c.id
     ${whereClause}`,
    values,
  );
  const total = Number(countRows[0]?.total ?? 0);

  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT p.id, p.category_id, c.name AS category_name, c.slug AS category_slug,
            p.name, p.slug, p.sku, p.description, p.price, p.stock, p.image_url,
            p.is_active, p.created_at, p.updated_at
     FROM products p
     INNER JOIN categories c ON p.category_id = c.id
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT ? OFFSET ?`,
    [...values, limit, offset],
  );

  return {
    items: rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getProductById(id: number) {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT p.id, p.category_id, c.name AS category_name, c.slug AS category_slug,
            p.name, p.slug, p.sku, p.description, p.price, p.stock, p.image_url,
            p.is_active, p.created_at, p.updated_at
     FROM products p
     INNER JOIN categories c ON p.category_id = c.id
     WHERE p.id = ? AND p.is_active = TRUE
     LIMIT 1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function getRelatedProducts(categoryId: number, excludeProductId: number, limit = 4) {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT p.id, p.category_id, c.name AS category_name, c.slug AS category_slug,
            p.name, p.slug, p.sku, p.description, p.price, p.stock, p.image_url
     FROM products p
     INNER JOIN categories c ON p.category_id = c.id
     WHERE p.is_active = TRUE AND p.category_id = ? AND p.id != ?
     ORDER BY p.stock DESC, p.id ASC
     LIMIT ?`,
    [categoryId, excludeProductId, limit],
  );
  return rows;
}

export async function getCategories() {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT c.id, c.name, c.slug, c.description, COUNT(p.id) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id AND p.is_active = TRUE
     GROUP BY c.id
     ORDER BY c.name ASC`,
  );
  return rows;
}

export async function getStoreInfo() {
  const [settingsRows] = await pool.query<RowDataPacket[]>(
    `SELECT id, store_name, tagline, description, contact_email, contact_phone, support_hours, currency
     FROM store_settings
     ORDER BY id ASC
     LIMIT 1`,
  );
  const [policyRows] = await pool.query<RowDataPacket[]>(
    `SELECT id, title, slug, content, updated_at
     FROM store_policies
     ORDER BY id ASC`,
  );
  const [statsRows] = await pool.query<RowDataPacket[]>(
    `SELECT
       COUNT(*) AS total_products,
       COALESCE(SUM(stock), 0) AS total_stock,
       SUM(CASE WHEN stock > 0 AND stock <= 10 THEN 1 ELSE 0 END) AS low_stock_count,
       SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END) AS out_of_stock_count
     FROM products
     WHERE is_active = TRUE`,
  );

  return {
    settings: settingsRows[0] ?? null,
    policies: policyRows,
    stats: statsRows[0] ?? {
      total_products: 0,
      total_stock: 0,
      low_stock_count: 0,
      out_of_stock_count: 0,
    },
  };
}

export async function getFaqs() {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, question, answer, category, sort_order
     FROM faqs
     ORDER BY sort_order ASC, id ASC`,
  );
  return rows;
}
