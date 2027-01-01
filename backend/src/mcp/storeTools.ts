import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { RowDataPacket } from 'mysql2/promise';
import { pool } from '../db/pool';
import * as storeService from '../services/storeService';

export function registerStoreTools(server: McpServer): void {
  const registerTool = server.tool.bind(server) as (
    name: string,
    description: string,
    schema: Record<string, z.ZodTypeAny>,
    cb: (args: any) => Promise<{ isError?: boolean; content: Array<{ type: 'text'; text: string }> }>,
  ) => void;

  registerTool(
    'search_products',
    'Search the store product catalog by keyword, category slug, and price range. Returns matching products with stock availability.',
    {
      query: z.string().trim().max(120).optional().describe('Search keyword for product name, description, or SKU'),
      category: z.string().trim().max(120).optional().describe('Category slug (e.g. audio-headphones, keyboards-mice, monitors-displays, workspace-ergonomics)'),
      min_price: z.number().min(0).optional().describe('Minimum price in USD'),
      max_price: z.number().min(0).optional().describe('Maximum price in USD'),
      limit: z.number().int().min(1).max(20).optional().default(10).describe('Maximum number of results to return'),
    },
    async ({
      query,
      category,
      min_price,
      max_price,
      limit,
    }: {
      query?: string;
      category?: string;
      min_price?: number;
      max_price?: number;
      limit?: number;
    }) => {
      const conditions: string[] = ['p.is_active = TRUE'];
      const values: (string | number)[] = [];

      if (query) {
        conditions.push('(p.name LIKE ? OR p.description LIKE ? OR p.sku LIKE ?)');
        const pattern = `%${query}%`;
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

      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT p.id, p.name, p.sku, p.description, p.price, p.stock, c.name AS category_name, c.slug AS category_slug
         FROM products p
         INNER JOIN categories c ON p.category_id = c.id
         WHERE ${conditions.join(' AND ')}
         ORDER BY p.price ASC
         LIMIT ?`,
        [...values, limit ?? 10],
      );

      if (rows.length === 0) {
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                count: 0,
                products: [],
                message: 'No products matched your search criteria.',
              }),
            },
          ],
        };
      }

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              count: rows.length,
              products: rows.map((p) => ({
                id: p.id,
                name: p.name,
                sku: p.sku,
                category: p.category_name,
                category_slug: p.category_slug,
                price: Number(p.price),
                stock: p.stock,
                in_stock: p.stock > 0,
                description: p.description,
              })),
            }),
          },
        ],
      };
    },
  );

  registerTool(
    'get_product_details',
    'Retrieve complete details for a specific product by its numeric ID.',
    {
      product_id: z.number().int().positive().describe('Numeric ID of the product'),
    },
    async ({ product_id }: { product_id: number }) => {
      const product = await storeService.getProductById(product_id);
      if (!product) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `Product with ID ${product_id} was not found.`,
            },
          ],
        };
      }

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              id: product.id,
              name: product.name,
              sku: product.sku,
              category: product.category_name,
              price: Number(product.price),
              stock: product.stock,
              in_stock: product.stock > 0,
              description: product.description,
            }),
          },
        ],
      };
    },
  );

  registerTool(
    'list_categories',
    'List all product categories with descriptions and active product counts.',
    {},
    async () => {
      const categories = await storeService.getCategories();
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ categories }),
          },
        ],
      };
    },
  );

  registerTool(
    'get_store_policies',
    'Retrieve official store policies including shipping, returns, refunds, and warranty.',
    {},
    async () => {
      const info = await storeService.getStoreInfo();
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ policies: info.policies }),
          },
        ],
      };
    },
  );

  registerTool(
    'get_store_information',
    'Retrieve store name, tagline, description, contact details, and support hours.',
    {},
    async () => {
      const info = await storeService.getStoreInfo();
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ store: info.settings }),
          },
        ],
      };
    },
  );

  registerTool(
    'get_store_faqs',
    'Retrieve frequently asked questions and answers, optionally filtered by keyword.',
    {
      keyword: z.string().trim().max(100).optional().describe('Optional keyword to filter FAQs'),
    },
    async ({ keyword }: { keyword?: string }) => {
      const faqs = await storeService.getFaqs();
      const filtered = keyword
        ? faqs.filter(
            (f) =>
              String(f.question).toLowerCase().includes(keyword.toLowerCase()) ||
              String(f.answer).toLowerCase().includes(keyword.toLowerCase()),
          )
        : faqs;

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ faqs: filtered }),
          },
        ],
      };
    },
  );
}
