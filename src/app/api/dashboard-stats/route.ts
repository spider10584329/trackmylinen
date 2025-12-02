import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    // Get token from cookie
    const token = request.cookies.get('token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    
    if (!decoded || !decoded.customer_id) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const customerId = decoded.customer_id;

    // Fetch all statistics in parallel
    const [
      totalItems,
      totalCategories,
      totalLocations,
      totalStatuses,
      totalUsers,
      inventoryCount,
      historyCount,
      statusBreakdown,
      categoryBreakdown,
      locationBreakdown,
      recentHistory
    ] = await Promise.all([
      // Total items
      prisma.item.count({
        where: { customer_id: customerId }
      }),
      
      // Total categories
      prisma.category.count({
        where: { customer_id: customerId }
      }),
      
      // Total locations
      prisma.location.count({
        where: { customer_id: customerId }
      }),
      
      // Total statuses
      prisma.status.count({
        where: { customer_id: customerId }
      }),
      
      // Total users
      prisma.user.count({
        where: { customer_id: customerId }
      }),
      
      // Total inventory items
      prisma.inventory.count({
        where: { customer_id: customerId }
      }),
      
      // Total history records
      prisma.history.count({
        where: { customer_id: customerId }
      }),
      
      // Inventory breakdown by status
      prisma.inventory.groupBy({
        by: ['status_id'],
        where: { customer_id: customerId },
        _count: true
      }),
      
      // Inventory breakdown by category
      prisma.inventory.groupBy({
        by: ['category_id'],
        where: { customer_id: customerId },
        _count: true
      }),
      
      // Inventory breakdown by location
      prisma.inventory.groupBy({
        by: ['location_id'],
        where: { customer_id: customerId },
        _count: true
      }),
      
      // Recent history (last 5 records)
      prisma.history.findMany({
        where: { customer_id: customerId },
        include: {
          item: true,
          category: true,
          location: true,
          status: true
        },
        orderBy: {
          id: 'desc'
        },
        take: 5
      })
    ]);

    // Get status names
    const statuses = await prisma.status.findMany({
      where: { customer_id: customerId }
    });
    
    const statusMap = Object.fromEntries(
      statuses.map(s => [s.id, s.status])
    );

    // Get category names
    const categories = await prisma.category.findMany({
      where: { customer_id: customerId }
    });
    
    const categoryMap = Object.fromEntries(
      categories.map(c => [c.id, c.name])
    );

    // Get location names
    const locations = await prisma.location.findMany({
      where: { customer_id: customerId }
    });
    
    const locationMap = Object.fromEntries(
      locations.map(l => [l.id, l.name])
    );

    // Calculate confirmed/at-risk inventory based on history table
    // Items with no history or history older than 6 months are at risk
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const sixMonthsAgoStr = sixMonthsAgo.toISOString().split('T')[0]; // Format as YYYY-MM-DD
    
    // Get all inventory items
    const allInventory = await prisma.inventory.findMany({
      where: { customer_id: customerId },
      select: { id: true, item_id: true }
    });
    
    // Get the latest history record for each item
    const latestHistoryByItem = await prisma.history.findMany({
      where: { customer_id: customerId },
      select: {
        item_id: true,
        date: true
      },
      orderBy: {
        id: 'desc'
      }
    });
    
    // Create a map of item_id to latest date
    const itemLastCheckMap = new Map<number, string>();
    for (const history of latestHistoryByItem) {
      if (!itemLastCheckMap.has(history.item_id)) {
        itemLastCheckMap.set(history.item_id, history.date);
      }
    }
    
    // Count confirmed (checked within 6 months) vs at-risk (older than 6 months or no history)
    let confirmedCount = 0;
    let atRiskCount = 0;
    
    for (const inventory of allInventory) {
      const lastCheckDate = itemLastCheckMap.get(inventory.item_id);
      
      if (!lastCheckDate) {
        // No history record - at risk
        atRiskCount++;
      } else {
        // Compare dates (history.date is stored as string in format YYYY-MM-DD or similar)
        if (lastCheckDate >= sixMonthsAgoStr) {
          confirmedCount++;
        } else {
          atRiskCount++;
        }
      }
    }

    // Format status breakdown
    const statusStats = statusBreakdown.map(item => ({
      name: statusMap[item.status_id] || 'Unknown',
      count: item._count
    }));

    // Format category breakdown
    const categoryStats = categoryBreakdown.map(item => ({
      name: categoryMap[item.category_id] || 'Unknown',
      count: item._count
    }));

    // Format location breakdown
    const locationStats = locationBreakdown.map(item => ({
      name: locationMap[item.location_id] || 'Unknown',
      count: item._count
    }));

    // Format recent history
    const recentActivity = recentHistory.map(h => ({
      id: h.id,
      itemName: h.item.name,
      tag: h.item.tag,
      category: h.category.name,
      location: h.location.name,
      status: h.status.status,
      date: h.date
    }));

    // Get at-risk items (items with no history or history older than 6 months)
    const atRiskInventory = allInventory.filter(inv => {
      const lastCheckDate = itemLastCheckMap.get(inv.item_id);
      return !lastCheckDate || lastCheckDate < sixMonthsAgoStr;
    });

    // Fetch full details for at-risk items
    const atRiskItemsDetails = await prisma.inventory.findMany({
      where: {
        id: { in: atRiskInventory.map(inv => inv.id) }
      },
      include: {
        item: true,
        category: true,
        location: true,
        status: true
      },
      orderBy: {
        id: 'desc'
      }
    });

    // Calculate days since last check for at-risk items
    const today = new Date();
    const atRiskItems = atRiskItemsDetails.map(inv => {
      const lastCheckDate = itemLastCheckMap.get(inv.item_id);
      let daysSinceLastCheck = 0;
      
      if (lastCheckDate) {
        const lastCheck = new Date(lastCheckDate);
        daysSinceLastCheck = Math.floor((today.getTime() - lastCheck.getTime()) / (1000 * 60 * 60 * 24));
      } else {
        // If no history, calculate from creation or use a large number
        daysSinceLastCheck = 999; // Indicating never checked
      }

      return {
        id: inv.id,
        itemName: inv.item.name,
        tag: inv.item.tag,
        category: inv.category.name,
        location: inv.location.name,
        status: inv.status.status,
        lastCheckDate: lastCheckDate || null,
        daysSinceLastCheck
      };
    });

    return NextResponse.json({
      success: true,
      stats: {
        totalItems,
        totalCategories,
        totalLocations,
        totalStatuses,
        totalUsers,
        inventoryCount,
        historyCount,
        confirmedCount,
        atRiskCount
      },
      breakdown: {
        byStatus: statusStats,
        byCategory: categoryStats,
        byLocation: locationStats,
        byConfirmation: [
          { name: 'Good Condition (< 6 months)', count: confirmedCount },
          { name: 'At Risk (≥ 6 months)', count: atRiskCount }
        ]
      },
      recentActivity,
      atRiskItems
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard statistics' }, { status: 500 });
  }
}
