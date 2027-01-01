import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { checkDatabaseConnection } from '../db/pool';
import { AppError } from '../middleware/errorHandler';
import * as storeService from '../services/storeService';

const productsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  search: z.string().trim().max(120).optional(),
  category: z.string().trim().max(120).optional(),
  min_price: z.coerce.number().min(0).optional(),
  max_price: z.coerce.number().min(0).optional(),
  in_stock: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'name_asc']).default('newest'),
});

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export async function healthCheck(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dbConnected = await checkDatabaseConnection();
    res.json({
      status: 'ok',
      database: dbConnected ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
}

export async function listProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = productsQuerySchema.parse(req.query);
    const result = await storeService.getProducts(query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = idParamSchema.parse(req.params);
    const product = await storeService.getProductById(id);
    if (!product) {
      throw new AppError('Product not found', 404);
    }
    const relatedProducts = await storeService.getRelatedProducts(product.category_id, product.id);
    res.json({ product, relatedProducts });
  } catch (err) {
    next(err);
  }
}

export async function listCategories(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const categories = await storeService.getCategories();
    res.json({ categories });
  } catch (err) {
    next(err);
  }
}

export async function getStoreInfo(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const info = await storeService.getStoreInfo();
    res.json(info);
  } catch (err) {
    next(err);
  }
}

export async function listFaqs(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const faqs = await storeService.getFaqs();
    res.json({ faqs });
  } catch (err) {
    next(err);
  }
}
