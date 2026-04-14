import { Request, Response } from 'express';
import { CompanyService } from '../services/company.service';

const companyService = new CompanyService();

export class CompanyController {
  async findAll(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string | undefined;
      const result = await companyService.findAll(page, limit, search);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch companies' });
    }
  }

  async findById(req: Request, res: Response): Promise<void> {
    try {
      const company = await companyService.findById(req.params.id as string);
      res.json(company);
    } catch (error: any) {
      if (error.message === 'Company not found') {
        res.status(404).json({ error: error.message });
        return;
      }
      res.status(500).json({ error: 'Failed to fetch company' });
    }
  }

  async create(req: Request, res: Response): Promise<void> {
    try {
      const company = await companyService.create(req.body);
      res.status(201).json(company);
    } catch (error) {
      res.status(500).json({ error: 'Failed to create company' });
    }
  }

  async update(req: Request, res: Response): Promise<void> {
    try {
      const company = await companyService.update(req.params.id as string, req.body);
      res.json(company);
    } catch (error: any) {
      if (error.message === 'Company not found') {
        res.status(404).json({ error: error.message });
        return;
      }
      res.status(500).json({ error: 'Failed to update company' });
    }
  }

  async delete(req: Request, res: Response): Promise<void> {
    try {
      await companyService.delete(req.params.id as string);
      res.json({ message: 'Company deleted successfully' });
    } catch (error: any) {
      if (error.message === 'Company not found') {
        res.status(404).json({ error: error.message });
        return;
      }
      res.status(500).json({ error: 'Failed to delete company' });
    }
  }

  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const companies = await companyService.getAll();
      res.json(companies);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch companies' });
    }
  }
}
