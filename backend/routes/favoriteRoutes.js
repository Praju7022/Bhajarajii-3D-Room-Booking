import express from 'express';
import {
  addFavorite,
  removeFavorite,
  getMyFavorites,
  getMyFavoriteIds,
} from '../controllers/favoriteController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getMyFavorites);
router.get('/ids', getMyFavoriteIds);
router.post('/:stayId', addFavorite);
router.delete('/:stayId', removeFavorite);

export default router;
