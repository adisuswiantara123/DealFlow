/**
 * DealFlow - CRM & Sales Pipeline Management
 * Developed by Adi Suswiantara
 * 
 * "Code with heart, build with logic."
 */

import { Request, Response } from 'express';
import { DealService } from '../services/deal.service';
import { DealStatus } from '@prisma/client';

const dealService = new DealService();

export class DealController {
  // Handler buat ambil semua data deal (dengan pagination & filter)
  async findAll(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const status = req.query.status as DealStatus | undefined;
      const search = req.query.search as string | undefined;
      
      const result = await dealService.findAll(page, limit, status, search);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: 'Gagal ambil data deals nih' });
    }
  }

  // Cari satu deal aja pake ID-nya
  async findById(req: Request, res: Response): Promise<void> {
    try {
      const deal = await dealService.findById(req.params.id as string);
      res.json(deal);
    } catch (error: any) {
      if (error.message === 'Deal not found') {
        res.status(404).json({ error: 'Deal-nya gak ketemu bro' });
        return;
      }
      res.status(500).json({ error: 'Gagal ambil data deal-nya' });
    }
  }

  // Buat bikin deal baru lewat API
  async create(req: Request, res: Response): Promise<void> {
    try {
      const deal = await dealService.create(req.body);
      res.status(201).json(deal);
    } catch (error: any) {
      if (error.message === 'Company not found' || error.message === 'Contact not found') {
        res.status(404).json({ error: 'Company atau Contact gak valid tuh' });
        return;
      }
      res.status(500).json({ error: 'Gagal bikin deal baru' });
    }
  }

  // Update data deal yang udah ada
  async update(req: Request, res: Response): Promise<void> {
    try {
      const deal = await dealService.update(req.params.id as string, req.body);
      res.json(deal);
    } catch (error: any) {
      if (error.message === 'Deal not found') {
        res.status(404).json({ error: 'Deal yang mau diupdate gak ada' });
        return;
      }
      res.status(500).json({ error: 'Gagal update deal-nya' });
    }
  }

  // Khusus buat update status deal (drag & drop)
  async updateStatus(req: Request, res: Response): Promise<void> {
    try {
      const { status } = req.body;
      const deal = await dealService.updateStatus(req.params.id as string, status);
      res.json(deal);
    } catch (error: any) {
      if (error.message === 'Deal not found') {
        res.status(404).json({ error: 'Deal-nya ilang, gak bisa update status' });
        return;
      }
      res.status(500).json({ error: 'Gagal ganti status deal' });
    }
  }

  // Buat hapus deal dari database
  async delete(req: Request, res: Response): Promise<void> {
    try {
      await dealService.delete(req.params.id as string);
      res.json({ message: 'Deal berhasil dihapus, mantap' });
    } catch (error: any) {
      if (error.message === 'Deal not found') {
        res.status(404).json({ error: 'Deal yang mau dihapus emang udah gak ada' });
        return;
      }
      res.status(500).json({ error: 'Gagal hapus deal' });
    }
  }

  // Ambil ringkasan data buat statistik dashboard
  async getSummary(_req: Request, res: Response): Promise<void> {
    try {
      const summary = await dealService.getSummary();
      res.json(summary);
    } catch (error) {
      res.status(500).json({ error: 'Gagal tarik data summary' });
    }
  }

  // Ambil data pipeline buat tampilan Kanban
  async getGroupedByStatus(_req: Request, res: Response): Promise<void> {
    try {
      const grouped = await dealService.getGroupedByStatus();
      res.json(grouped);
    } catch (error) {
      res.status(500).json({ error: 'Gagal ambil data pipeline' });
    }
  }
}

