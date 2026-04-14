/**
 * DealFlow - CRM & Sales Pipeline Management
 * Developed by Adi Suswiantara
 * 
 * "Code with heart, build with logic."
 */

import { Router } from 'express';
import { body } from 'express-validator';
import { DealController } from '../controllers/deal.controller';
import { validate } from '../middleware/validate.middleware';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();
const controller = new DealController();

// Mesti login dulu kalo mau pake route ini
router.use(authMiddleware);

// Route buat urusan deals
router.get('/summary', controller.getSummary);
router.get('/pipeline', controller.getGroupedByStatus);
router.get('/', controller.findAll);
router.get('/:id', controller.findById);

// Validasi input pas bikin deal
router.post(
  '/',
  validate([
    body('title').trim().notEmpty().withMessage('Judul deal harus diisi ya').escape(),
    body('amount').optional().isFloat({ min: 0 }).withMessage('Nilai deal harus angka positif'),
    body('status').optional().isIn(['LEAD', 'CONTACTED', 'NEGOTIATION', 'WON', 'LOST']).withMessage('Status-nya ngaco nih'),
    body('closingDate').optional().isISO8601().withMessage('Format tanggal closing salah'),
    body('companyId').notEmpty().withMessage('Perusahaan wajib dipilih'),
    body('contactId').optional(),
  ]),
  controller.create
);

// Validasi input pas update deal
router.put(
  '/:id',
  validate([
    body('title').optional().trim().notEmpty().withMessage('Judul deal jangan dikosongin').escape(),
    body('amount').optional().isFloat({ min: 0 }).withMessage('Nilai deal harus angka positif'),
    body('status').optional().isIn(['LEAD', 'CONTACTED', 'NEGOTIATION', 'WON', 'LOST']).withMessage('Status-nya ngaco nih'),
    body('closingDate').optional().isISO8601().withMessage('Format tanggal closing salah'),
    body('companyId').optional().notEmpty().withMessage('Perusahaan wajib dipilih'),
    body('contactId').optional(),
  ]),
  controller.update
);

// Update status doang (buat drag and drop kanban)
router.patch(
  '/:id/status',
  validate([
    body('status').isIn(['LEAD', 'CONTACTED', 'NEGOTIATION', 'WON', 'LOST']).withMessage('Status-nya ngaco nih'),
  ]),
  controller.updateStatus
);

// Hapus deal lewat ID
router.delete('/:id', controller.delete);

export default router;

