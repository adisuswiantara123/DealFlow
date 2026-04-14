import { Router } from 'express';
import { body } from 'express-validator';
import { ContactController } from '../controllers/contact.controller';
import { validate } from '../middleware/validate.middleware';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();
const controller = new ContactController();

router.use(authMiddleware);

router.get('/', controller.findAll);
router.get('/company/:companyId', controller.getByCompany);
router.get('/:id', controller.findById);

router.post(
  '/',
  validate([
    body('name').trim().notEmpty().withMessage('Contact name is required').escape(),
    body('email').optional().isEmail().withMessage('Valid email required').normalizeEmail(),
    body('position').optional().trim().escape(),
    body('phone').optional().trim().escape(),
    body('companyId').notEmpty().withMessage('Company is required'),
  ]),
  controller.create
);

router.put(
  '/:id',
  validate([
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty').escape(),
    body('email').optional().isEmail().withMessage('Valid email required').normalizeEmail(),
    body('position').optional().trim().escape(),
    body('phone').optional().trim().escape(),
    body('companyId').optional().notEmpty().withMessage('Company is required'),
  ]),
  controller.update
);

router.delete('/:id', controller.delete);

export default router;
