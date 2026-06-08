import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const createOrder = async (req: Request, res: Response) => {
  const { 
    id, orderType, floor, table, items, customerType, 
    customerName, discount, discountType, status, paymentMethod, totalAmount 
  } = req.body;

  try {
    console.log('Processing order with data:', JSON.stringify(req.body, null, 2));
    
    const orderData = {
      orderType,
      floor,
      tableNo: table,
      customerType,
      customerName,
      discount: parseFloat(discount.toString()),
      discountType,
      status: status || 'pending',
      paymentMethod,
      totalAmount: parseFloat(totalAmount.toString()),
    };

    const result = await prisma.order.upsert({
      where: { id: id },
      update: {
        ...orderData,
        items: {
          deleteMany: {}, // Clear existing items for the update
          create: items.map((item: any) => ({
            menuItemId: parseInt(item.menuItem.id.toString()),
            quantity: parseInt(item.quantity.toString()),
            selectedSize: item.selectedSize,
            price: parseFloat(item.menuItem.price.toString())
          }))
        }
      },
      create: {
        id,
        ...orderData,
        items: {
          create: items.map((item: any) => ({
            menuItemId: parseInt(item.menuItem.id.toString()),
            quantity: parseInt(item.quantity.toString()),
            selectedSize: item.selectedSize,
            price: parseFloat(item.menuItem.price.toString())
          }))
        }
      },
      include: {
        items: true
      }
    });

    res.status(201).json(result);
  } catch (error: any) {
    console.error('Error processing order:', error);
    res.status(500).json({ 
      error: 'Internal server error', 
      details: error.message,
      code: error.code 
    });
  }
};

export const getOrders = async (req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: {
            menuItem: true
          }
        }
      }
    });
    
    // Map to frontend structure
    const mappedOrders = orders.map((order: any) => ({
      ...order,
      table: order.tableNo,
      items: order.items.map((item: any) => ({
        menuItem: {
          id: item.menuItem.id.toString(),
          name: item.menuItem.name,
          image: item.menuItem.image,
          price: Number(item.menuItem.price)
        },
        quantity: item.quantity,
        selectedSize: item.selectedSize
      }))
    }));

    res.json(mappedOrders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const totalRevenueResult = await prisma.order.aggregate({
      _sum: { totalAmount: true },
      where: { 
        status: {
          equals: 'completed',
          mode: 'insensitive'
        }
      }
    });

    const activeOrdersCount = await prisma.order.count({
      where: { 
        status: {
          equals: 'pending',
          mode: 'insensitive'
        }
      }
    });

    const totalOrdersCount = await prisma.order.count();

    // Mocking customer growth and top category for now based on actual data
    const topCategoryResult = await prisma.orderItem.groupBy({
      by: ['menuItemId'],
      _count: { menuItemId: true },
      orderBy: { _count: { menuItemId: 'desc' } },
      take: 1
    });

    let topCategory = 'N/A';
    if (topCategoryResult.length > 0) {
      const item = await prisma.menuItem.findUnique({
        where: { id: topCategoryResult[0].menuItemId }
      });
      topCategory = item?.category || 'N/A';
    }

    res.json({
      revenue: totalRevenueResult._sum.totalAmount || 0,
      activeOrders: activeOrdersCount,
      totalOrders: totalOrdersCount,
      topCategory: topCategory,
      customerGrowth: 0 // Would need historical data to calculate %
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
