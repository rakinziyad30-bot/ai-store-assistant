import { Router } from 'express';
import * as storeController from '../controllers/storeController';

const router = Router();

router.get('/health', storeController.healthCheck);
router.get('/products', storeController.listProducts);
router.get('/products/:id', storeController.getProduct);
router.get('/categories', storeController.listCategories);
router.get('/store-info', storeController.getStoreInfo);
router.get('/faqs', storeController.listFaqs);

export default router;
