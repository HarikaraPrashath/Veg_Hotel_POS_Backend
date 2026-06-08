import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import fs from 'fs';
import path from 'path';

export const createMenuItem = async (req: Request, res: Response) => {
  const { name, code, category, price, sizes } = req.body;
  const image = req.file ? `/uploads/images/${req.file.filename}` : null;

  try {
    const menuItem = await prisma.menuItem.create({
      data: {
        name,
        code,
        category,
        price: parseFloat(price),
        image,
        sizes: sizes ? {
          create: JSON.parse(sizes).map((s: any) => ({
            name: s.name,
            size: s.size,
            price: parseFloat(s.price)
          }))
        } : undefined
      },
      include: {
        sizes: true
      }
    });

    res.status(201).json(menuItem);
  } catch (error) {
    console.error('Create menu item error:', error);
    res.status(500).json({ error: 'Failed to create menu item' });
  }
};

export const updateMenuItem = async (req: Request, res: Response) => {
  const { id } = req.params as { id: string };
  const { name, code, category, price, sizes } = req.body;
  
  try {
    const existingItem = await prisma.menuItem.findUnique({ where: { id: parseInt(id) } });
    if (!existingItem) return res.status(404).json({ error: 'Item not found' });

    let image = existingItem.image;
    if (req.file) {
      // Delete old image if it exists
      if (existingItem.image && existingItem.image.startsWith('/uploads/')) {
        const oldImagePath = path.join(__dirname, '../..', existingItem.image);
        if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
      }
      image = `/uploads/images/${req.file.filename}`;
    }

    const updatedItem = await prisma.menuItem.update({
      where: { id: parseInt(id) },
      data: {
        name,
        code,
        category,
        price: parseFloat(price),
        image,
        sizes: sizes ? {
          deleteMany: {},
          create: JSON.parse(sizes).map((s: any) => ({
            name: s.name,
            size: s.size,
            price: parseFloat(s.price)
          }))
        } : undefined
      },
      include: {
        sizes: true
      }
    });

    res.json(updatedItem);
  } catch (error) {
    console.error('Update menu item error:', error);
    res.status(500).json({ error: 'Failed to update menu item' });
  }
};

export const deleteMenuItem = async (req: Request, res: Response) => {
  const { id } = req.params as { id: string };

  try {
    const item = await prisma.menuItem.findUnique({ where: { id: parseInt(id) } });
    if (item && item.image && item.image.startsWith('/uploads/')) {
      const imagePath = path.join(__dirname, '../..', item.image);
      if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
    }

    await prisma.menuItem.delete({ where: { id: parseInt(id) } });
    res.json({ message: 'Menu item deleted' });
  } catch (error) {
    console.error('Delete menu item error:', error);
    res.status(500).json({ error: 'Failed to delete menu item' });
  }
};
