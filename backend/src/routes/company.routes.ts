import { Router } from 'express';
import { body } from 'express-validator';
import { CompanyController } from '../controllers/company.controller';
import { validate } from '../middleware/validate.middleware';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();
const controller = new CompanyController();

router.use(authMiddleware);

router.get('/', controller.findAll);
router.get('/all', controller.getAll);
router.get('/:id', controller.findById);

router.post(
  '/',
  validate([
    body('name').trim().notEmpty().withMessage('Company name is required').escape(),
    body('email').optional().isEmail().withMessage('Valid email required').normalizeEmail(),
    body('industry').optional().trim().escape(),
    body('phone').optional().trim().escape(),
    body('address').optional().trim().escape(),
  ]),
  controller.create
);

router.put(
  '/:id',
  validate([
    body('name').optional().trim().notEmpty().withMessage('Company name cannot be empty').escape(),
    body('email').optional().isEmail().withMessage('Valid email required').normalizeEmail(),
    body('industry').optional().trim().escape(),
    body('phone').optional().trim().escape(),
    body('address').optional().trim().escape(),
  ]),
  controller.update
);

router.delete('/:id', controller.delete);

export default router;
