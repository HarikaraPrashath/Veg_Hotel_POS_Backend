import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export const register = async (req: Request, res: Response) => {
  const { username, password, role } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        role: role || 'ADMIN' // Default first user as Admin for setup
      }
    });

    res.status(201).json({ message: 'User created successfully', userId: user.id });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Failed to register user' });
  }
};

export const login = async (req: Request, res: Response) => {
  const { username, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { username } });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ 
      token, 
      user: { id: user.id, username: user.username, role: user.role } 
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

export const createServant = async (req: Request, res: Response) => {
  // Only Admin can call this (middleware will check)
  const { username, password } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        role: 'SERVANT'
      }
    });

    res.status(201).json({ message: 'Servant account created', servantId: user.id });
  } catch (error) {
    console.error('Create servant error:', error);
    res.status(500).json({ error: 'Failed to create servant account' });
  }
};

export const getServants = async (req: Request, res: Response) => {
  try {
    const servants = await prisma.user.findMany({
      where: { role: 'SERVANT' },
      select: { id: true, username: true, role: true, createdAt: true }
    });
    res.json(servants);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch servants' });
  }
};
