import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

export interface SupplierRecord {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  city: string;
  gstin?: string;
  paymentTerms: string;
  leadTimeDays: number;
}

export interface PurchaseOrderRecord {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  warehouseId: string;
  warehouseName: string;
  status: "DRAFT" | "ORDERED" | "PARTIALLY_RECEIVED" | "RECEIVED" | "CLOSED" | "CANCELLED";
  expectedDate: string;
  shippingFee: number;
  taxAmount: number;
  notes: string;
  items: {
    variantId: string;
    sku: string;
    productTitle: string;
    orderedQty: number;
    receivedQty: number;
    unitCost: number;
  }[];
  createdAt: string;
}

export interface InventoryTransferRecord {
  id: string;
  transferNumber: string;
  originWarehouseId: string;
  originWarehouseName: string;
  destWarehouseId: string;
  destWarehouseName: string;
  status: "DRAFT" | "IN_TRANSIT" | "RECEIVED" | "CANCELLED";
  trackingRef: string;
  expectedArrival: string;
  notes: string;
  items: { variantId: string; sku: string; productTitle: string; qty: number }[];
  createdAt: string;
}

interface ProcurementStore {
  suppliers: SupplierRecord[];
  purchaseOrders: PurchaseOrderRecord[];
  transfers: InventoryTransferRecord[];
}

const DEFAULT_STORE: ProcurementStore = {
  suppliers: [
    {
      id: "sup_jodhpur_frames",
      name: "Mahesh Jangid",
      company: "Marwar Frame Mouldings & Acrylic",
      email: "dispatch@marwarframes.example",
      phone: "+91 98290 00112",
      city: "Jodhpur, Rajasthan",
      gstin: "08AAECM1234F1Z5",
      paymentTerms: "Net 15",
      leadTimeDays: 4,
    },
    {
      id: "sup_archival_paper",
      name: "Neha Kulkarni",
      company: "Deccan Archival Print Media",
      email: "orders@deccanmedia.example",
      phone: "+91 98201 00449",
      city: "Pune, Maharashtra",
      paymentTerms: "Net 30",
      leadTimeDays: 6,
    },
  ],
  purchaseOrders: [],
  transfers: [],
};

const SETTING_KEY = "uphariq_procurement_os_v1";

async function readStore(): Promise<ProcurementStore> {
  const row = await prisma.storeSetting.findUnique({ where: { key: SETTING_KEY } });
  if (!row || !row.value || typeof row.value !== "object") return JSON.parse(JSON.stringify(DEFAULT_STORE));
  const v = row.value as Partial<ProcurementStore>;
  return {
    suppliers: v.suppliers?.length ? v.suppliers : DEFAULT_STORE.suppliers,
    purchaseOrders: Array.isArray(v.purchaseOrders) ? v.purchaseOrders : [],
    transfers: Array.isArray(v.transfers) ? v.transfers : [],
  };
}

export async function GET() {
  try {
    await requireStaff("inventory:read");
    const [store, warehouses, variants] = await Promise.all([
      readStore(),
      prisma.warehouse.findMany({ orderBy: { isPrimary: "desc" } }),
      prisma.productVariant.findMany({
        take: 100,
        include: { product: { select: { title: true } } },
        orderBy: { createdAt: "desc" },
      }),
    ]);
    return NextResponse.json({ ...store, warehouses, variants });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaff("inventory:write");
    const body = await request.json();
    const store = await readStore();

    if (body.action === "create_supplier") {
      const sup: SupplierRecord = {
        id: `sup_${Date.now().toString(36)}`,
        name: String(body.name || "").trim(),
        company: String(body.company || "").trim(),
        email: String(body.email || "").trim(),
        phone: String(body.phone || "").trim(),
        city: String(body.city || "Jodhpur, Rajasthan").trim(),
        gstin: body.gstin ? String(body.gstin).trim() : undefined,
        paymentTerms: String(body.paymentTerms || "Net 15"),
        leadTimeDays: Number(body.leadTimeDays || 5),
      };
      store.suppliers.unshift(sup);
    } else if (body.action === "create_po") {
      const supplier = store.suppliers.find((s) => s.id === body.supplierId);
      const warehouse = await prisma.warehouse.findUnique({ where: { id: String(body.warehouseId) } });
      const variant = await prisma.productVariant.findUnique({
        where: { id: String(body.variantId) },
        include: { product: { select: { title: true } } },
      });
      if (!supplier || !warehouse || !variant) {
        return NextResponse.json({ error: "Select a valid supplier, warehouse, and product variant." }, { status: 400 });
      }
      const qty = Math.max(1, parseInt(String(body.qty || 10), 10));
      const unitCost = Math.max(0, Number(body.unitCost || 180));
      const po: PurchaseOrderRecord = {
        id: `po_${Date.now().toString(36)}`,
        poNumber: `PO-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        supplierId: supplier.id,
        supplierName: supplier.company,
        warehouseId: warehouse.id,
        warehouseName: warehouse.name,
        status: "ORDERED",
        expectedDate: String(body.expectedDate || new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10)),
        shippingFee: Number(body.shippingFee || 0),
        taxAmount: Math.round(qty * unitCost * 0.12),
        notes: String(body.notes || ""),
        items: [
          {
            variantId: variant.id,
            sku: variant.sku,
            productTitle: `${variant.product.title} (${variant.title})`,
            orderedQty: qty,
            receivedQty: 0,
            unitCost,
          },
        ],
        createdAt: new Date().toISOString(),
      };
      store.purchaseOrders.unshift(po);
    } else if (body.action === "receive_po") {
      const idx = store.purchaseOrders.findIndex((p) => p.id === body.poId);
      if (idx < 0) return NextResponse.json({ error: "Purchase order not found" }, { status: 404 });
      const po = store.purchaseOrders[idx];
      if (po.status === "RECEIVED" || po.status === "CANCELLED") {
        return NextResponse.json({ error: `PO is already ${po.status}` }, { status: 400 });
      }

      // Transactionally increment actual physical stock only upon receiving!
      await prisma.$transaction(async (tx) => {
        for (const item of po.items) {
          const remaining = Math.max(0, item.orderedQty - item.receivedQty);
          if (remaining <= 0) continue;
          const v = await tx.productVariant.findUnique({ where: { id: item.variantId } });
          if (!v) continue;
          const nextStock = v.stockQuantity + remaining;
          await tx.productVariant.update({
            where: { id: v.id },
            data: { stockQuantity: nextStock },
          });
          await tx.inventoryLevel.upsert({
            where: { warehouseId_variantId: { warehouseId: po.warehouseId, variantId: v.id } },
            update: { available: { increment: remaining } },
            create: { warehouseId: po.warehouseId, variantId: v.id, available: nextStock },
          });
          await tx.inventoryMovement.create({
            data: {
              warehouseId: po.warehouseId,
              variantId: v.id,
              delta: remaining,
              reason: "PURCHASE_ORDER_RECEIPT",
              note: `Received ${po.poNumber} from ${po.supplierName}`,
              performedBy: staff.email,
            },
          });
          item.receivedQty = item.orderedQty;
        }
      });
      po.status = "RECEIVED";
    } else if (body.action === "create_transfer") {
      const originWh = await prisma.warehouse.findUnique({ where: { id: String(body.originWarehouseId) } });
      const destWh = await prisma.warehouse.findUnique({ where: { id: String(body.destWarehouseId) } });
      const variant = await prisma.productVariant.findUnique({
        where: { id: String(body.variantId) },
        include: { product: { select: { title: true } } },
      });
      if (!originWh || !destWh || !variant || originWh.id === destWh.id) {
        return NextResponse.json({ error: "Select distinct origin and destination warehouses plus a valid variant." }, { status: 400 });
      }
      const qty = Math.max(1, parseInt(String(body.qty || 5), 10));
      const tr: InventoryTransferRecord = {
        id: `tr_${Date.now().toString(36)}`,
        transferNumber: `TRF-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        originWarehouseId: originWh.id,
        originWarehouseName: originWh.name,
        destWarehouseId: destWh.id,
        destWarehouseName: destWh.name,
        status: "IN_TRANSIT",
        trackingRef: String(body.trackingRef || "INTERNAL-DISPATCH"),
        expectedArrival: String(body.expectedArrival || new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10)),
        notes: String(body.notes || ""),
        items: [{ variantId: variant.id, sku: variant.sku, productTitle: `${variant.product.title} (${variant.title})`, qty }],
        createdAt: new Date().toISOString(),
      };
      // Deduct from origin warehouse level on dispatch
      await prisma.inventoryMovement.create({
        data: {
          warehouseId: originWh.id,
          variantId: variant.id,
          delta: -qty,
          reason: "TRANSFER_DISPATCH",
          note: `Dispatched ${tr.transferNumber} to ${destWh.name}`,
          performedBy: staff.email,
        },
      });
      store.transfers.unshift(tr);
    } else if (body.action === "receive_transfer") {
      const idx = store.transfers.findIndex((t) => t.id === body.transferId);
      if (idx < 0) return NextResponse.json({ error: "Transfer not found" }, { status: 404 });
      const tr = store.transfers[idx];
      if (tr.status !== "IN_TRANSIT") {
        return NextResponse.json({ error: `Transfer is already ${tr.status}` }, { status: 400 });
      }
      await prisma.$transaction(async (tx) => {
        for (const item of tr.items) {
          await tx.inventoryLevel.upsert({
            where: { warehouseId_variantId: { warehouseId: tr.destWarehouseId, variantId: item.variantId } },
            update: { available: { increment: item.qty } },
            create: { warehouseId: tr.destWarehouseId, variantId: item.variantId, available: item.qty },
          });
          await tx.inventoryMovement.create({
            data: {
              warehouseId: tr.destWarehouseId,
              variantId: item.variantId,
              delta: item.qty,
              reason: "TRANSFER_RECEIPT",
              note: `Received ${tr.transferNumber} from ${tr.originWarehouseName}`,
              performedBy: staff.email,
            },
          });
        }
      });
      tr.status = "RECEIVED";
    } else {
      return NextResponse.json({ error: "Unknown procurement action" }, { status: 400 });
    }

    await prisma.storeSetting.upsert({
      where: { key: SETTING_KEY },
      update: { value: store as unknown as object },
      create: { key: SETTING_KEY, value: store as unknown as object },
    });

    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: `procurement.${body.action}`,
      entityType: "Procurement",
      entityId: body.poId || body.transferId || "record",
    });

    return NextResponse.json(store);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
