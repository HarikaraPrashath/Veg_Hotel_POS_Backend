import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { id: 'asc' }
    });
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMenuItems = async (req: Request, res: Response) => {
  try {
    const { category } = req.query;
    
    const menuItems = await prisma.menuItem.findMany({
      where: category && category !== 'all' ? {
        category: category as string
      } : {},
      include: {
        sizes: {
          select: {
            name: true,
            size: true,
            price: true
          }
        }
      }
    });

    res.json(menuItems);
  } catch (error) {
    console.error('Error fetching menu items:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
