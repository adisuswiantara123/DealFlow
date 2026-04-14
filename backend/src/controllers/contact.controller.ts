/**
 * DealFlow - CRM & Sales Pipeline Management
 * Developed by Adi Suswiantara
 * 
 * "Code with heart, build with logic."
 */

import { Request, Response } from 'express';
import { ContactService } from '../services/contact.service';

const contactService = new ContactService();

export class ContactController {
  // Ambil semua kontak (bisa difilter pak search ama companyId)
  async findAll(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string | undefined;
      const companyId = req.query.companyId as string | undefined;
      const result = await contactService.findAll(page, limit, search, companyId);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: 'Gagal ambil data kontak' });
    }
  }

  // Cari satu kontak spesifik lewat ID-nya
  async findById(req: Request, res: Response): Promise<void> {
    try {
      const contact = await contactService.findById(req.params.id as string);
      res.json(contact);
    } catch (error: any) {
      if (error.message === 'Contact not found') {
        res.status(404).json({ error: 'Kontaknya gak ketemu nih' });
        return;
      }
      res.status(500).json({ error: 'Terjadi masalah pas nyari kontak' });
    }
  }

  // Tambah kontak baru ke database
  async create(req: Request, res: Response): Promise<void> {
    try {
      const contact = await contactService.create(req.body);
      res.status(201).json(contact);
    } catch (error: any) {
      if (error.message === 'Company not found') {
        res.status(404).json({ error: 'Perusahaannya gak ada, buat dulu dong' });
        return;
      }
      res.status(500).json({ error: 'Gagal nambah kontak baru' });
    }
  }

  // Update data kontak yang sudah ada
  async update(req: Request, res: Response): Promise<void> {
    try {
      const contact = await contactService.update(req.params.id as string, req.body);
      res.json(contact);
    } catch (error: any) {
      if (error.message === 'Contact not found' || error.message === 'Company not found') {
        res.status(404).json({ error: 'Kontak atau perusahaannya gak ketemu' });
        return;
      }
      res.status(500).json({ error: 'Gagal update data kontak' });
    }
  }

  // Buang kontak dari database
  async delete(req: Request, res: Response): Promise<void> {
    try {
      await contactService.delete(req.params.id as string);
      res.json({ message: 'Kontak udah dihapus' });
    } catch (error: any) {
      if (error.message === 'Contact not found') {
        res.status(404).json({ error: 'Mau hapus tapi kontaknya emang gak ada' });
        return;
      }
      res.status(500).json({ error: 'Gagal hapus kontak' });
    }
  }

  // Ambil semua kontak yang kerja di satu perusahaan tertentu
  async getByCompany(req: Request, res: Response): Promise<void> {
    try {
      const contacts = await contactService.getByCompany(req.params.companyId as string);
      res.json(contacts);
    } catch (error) {
      res.status(500).json({ error: 'Gagal ngambil data kontak perusahaan' });
    }
  }
}

