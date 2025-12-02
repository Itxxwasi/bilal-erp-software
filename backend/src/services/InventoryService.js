import Item from '../models/Item.js';
import { logger } from '../utils/logger.js';

export class InventoryService {
  static async updateStock(itemId, warehouseId, qtyChange, companyId) {
    const item = await Item.findOne({ _id: itemId, companyId });
    if (!item) throw new Error('Item not found');

    let warehouseStock = item.warehouseStocks.find(
      ws => ws.warehouseId.toString() === warehouseId.toString()
    );

    if (!warehouseStock) {
      warehouseStock = { warehouseId, qty: 0, reserved: 0, averageCost: 0 };
      item.warehouseStocks.push(warehouseStock);
    }

    warehouseStock.qty += qtyChange;
    if (warehouseStock.qty < 0) {
      throw new Error('Insufficient stock');
    }

    await item.save();
    return item;
  }

  static async reserveStock(itemId, warehouseId, qty, companyId) {
    const item = await Item.findOne({ _id: itemId, companyId });
    if (!item) throw new Error('Item not found');

    const warehouseStock = item.warehouseStocks.find(
      ws => ws.warehouseId.toString() === warehouseId.toString()
    );

    if (!warehouseStock) throw new Error('Item not in warehouse');
    
    const available = warehouseStock.qty - warehouseStock.reserved;
    if (available < qty) {
      throw new Error('Insufficient available stock');
    }

    warehouseStock.reserved += qty;
    await item.save();
    return item;
  }

  static async releaseReservation(itemId, warehouseId, qty, companyId) {
    const item = await Item.findOne({ _id: itemId, companyId });
    if (!item) throw new Error('Item not found');

    const warehouseStock = item.warehouseStocks.find(
      ws => ws.warehouseId.toString() === warehouseId.toString()
    );

    if (warehouseStock) {
      warehouseStock.reserved = Math.max(0, warehouseStock.reserved - qty);
      await item.save();
    }

    return item;
  }
}

