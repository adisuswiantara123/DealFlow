/**
 * DealFlow - CRM & Sales Pipeline Management
 * Developed by Adi Suswiantara
 * 
 * "Code with heart, build with logic."
 */

import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { AuthRequest } from '../middleware/auth.middleware';

const authService = new AuthService();

export class AuthController {
  // Handler buat daftar akun baru
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { name, email, password } = req.body;
      const result = await authService.register(name, email, password);
      res.status(201).json(result);
    } catch (error: any) {
      if (error.message === 'Email already registered') {
        res.status(409).json({ error: 'Email-nya udah kepake, coba yang lain bro' });
        return;
      }
      res.status(500).json({ error: 'Gagal daftar nih, coba lagi nanti ya' });
    }
  }

  // Handler buat login ke sistem
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      res.json(result);
    } catch (error: any) {
      if (error.message === 'Invalid email or password') {
        res.status(401).json({ error: 'Email atau password-nya salah tuh, cek lagi' });
        return;
      }
      res.status(500).json({ error: 'Gagal login, ada masalah di server kayaknya' });
    }
  }

  // Ambil data profil user yang lagi aktif
  async getProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = await authService.getProfile(req.user!.id);
      res.json(user);
    } catch (error: any) {
      res.status(404).json({ error: 'Profil gak ketemu nih' });
    }
  }
}

