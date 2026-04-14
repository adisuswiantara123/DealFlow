/**
 * DealFlow - CRM & Sales Pipeline Management
 * Developed by Adi Suswiantara
 * 
 * "Code with heart, build with logic."
 */

import { Request, Response } from 'express';
import { CompanyService } from '../services/company.service';

const companyService = new CompanyService();

export class CompanyController {
  // Ambil semua data perusahaan (pake pagination ama search)
  async findAll(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string | undefined;
      const result = await companyService.findAll(page, limit, search);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: 'Gagal ngambil daftar perusahaan nih' });
    }
  }

  // Cari detail satu perusahaan doang lewat ID
  async findById(req: Request, res: Response): Promise<void> {
    try {
      const company = await companyService.findById(req.params.id as string);
      res.json(company);
    } catch (error: any) {
      if (error.message === 'Company not found') {
        res.status(404).json({ error: 'Perusahaannya gak ada bro' });
        return;
      }
      res.status(500).json({ error: 'Terjadi kesalahan pas nyari detail perusahaan' });
    }
  }

  // Bikin data perusahaan baru di database
  async create(req: Request, res: Response): Promise<void> {
    try {
      const company = await companyService.create(req.body);
      res.status(201).json(company);
    } catch (error) {
      res.status(500).json({ error: 'Gagal nambah perusahaan baru' });
    }
  }

  // Update data perusahaan yang udah ada
  async update(req: Request, res: Response): Promise<void> {
    try {
      const company = await companyService.update(req.params.id as string, req.body);
      res.json(company);
    } catch (error: any) {
      if (error.message === 'Company not found') {
        res.status(404).json({ error: 'Perusahaan yang mau diupdate gak ketemu' });
        return;
      }
      res.status(500).json({ error: 'Gagal update data perusahaan' });
    }
  }

  // Hapus perusahaan permanen
  async delete(req: Request, res: Response): Promise<void> {
    try {
      await companyService.delete(req.params.id as string);
      res.json({ message: 'Perusahaan udah dihapus ya' });
    } catch (error: any) {
      if (error.message === 'Company not found') {
        res.status(404).json({ error: 'Mau hapus tapi perusahaannya gak ada' });
        return;
      }
      res.status(500).json({ error: 'Gagal hapus perusahaan' });
    }
  }

  // Ambil semua list perusahaan (buat dropdown menu)
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const companies = await companyService.getAll();
      res.json(companies);
    } catch (error) {
      res.status(500).json({ error: 'Gagal ambil semua data perusahaan' });
    }
  }
}

