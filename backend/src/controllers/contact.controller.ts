import { Request, Response } from 'express';
import { ContactService } from '../services/contact.service';

const contactService = new ContactService();

export class ContactController {
  async findAll(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string | undefined;
      const companyId = req.query.companyId as string | undefined;
      const result = await contactService.findAll(page, limit, search, companyId);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch contacts' });
    }
  }

  async findById(req: Request, res: Response): Promise<void> {
    try {
      const contact = await contactService.findById(req.params.id as string);
      res.json(contact);
    } catch (error: any) {
      if (error.message === 'Contact not found') {
        res.status(404).json({ error: error.message });
        return;
      }
      res.status(500).json({ error: 'Failed to fetch contact' });
    }
  }

  async create(req: Request, res: Response): Promise<void> {
    try {
      const contact = await contactService.create(req.body);
      res.status(201).json(contact);
    } catch (error: any) {
      if (error.message === 'Company not found') {
        res.status(404).json({ error: error.message });
        return;
      }
      res.status(500).json({ error: 'Failed to create contact' });
    }
  }

  async update(req: Request, res: Response): Promise<void> {
    try {
      const contact = await contactService.update(req.params.id as string, req.body);
      res.json(contact);
    } catch (error: any) {
      if (error.message === 'Contact not found' || error.message === 'Company not found') {
        res.status(404).json({ error: error.message });
        return;
      }
      res.status(500).json({ error: 'Failed to update contact' });
    }
  }

  async delete(req: Request, res: Response): Promise<void> {
    try {
      await contactService.delete(req.params.id as string);
      res.json({ message: 'Contact deleted successfully' });
    } catch (error: any) {
      if (error.message === 'Contact not found') {
        res.status(404).json({ error: error.message });
        return;
      }
      res.status(500).json({ error: 'Failed to delete contact' });
    }
  }

  async getByCompany(req: Request, res: Response): Promise<void> {
    try {
      const contacts = await contactService.getByCompany(req.params.companyId as string);
      res.json(contacts);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch contacts' });
    }
  }
}
