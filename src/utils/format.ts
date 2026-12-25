import { DeliveryMethodId, Language, Order } from '../types';

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBengaliDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => BENGALI_DIGITS[Number(d)]);
}

export function formatNumber(value: number, lang: Language): string {
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
  return lang === 'bn' ? toBengaliDigits(formatted) : formatted;
}

export function formatBDT(amount: number, lang: Language): string {
  return `৳${formatNumber(amount, lang)}`;
}

export function formatDate(iso: string, lang: Language): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const formatted = date.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return formatted;
}

export function formatDateTime(iso: string, lang: Language): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function isValidBDPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s-]/g, '');
  return /^(\+880|880|0)?1[3-9]\d{8}$/.test(cleaned);
}

export const DELIVERY_FEES: Record<DeliveryMethodId, number> = {
  dhaka_standard: 60,
  dhaka_express: 120,
  outside_dhaka: 130,
  store_pickup: 0,
};

export const BD_DIVISIONS = [
  'Dhaka',
  'Chattogram',
  'Sylhet',
  'Rajshahi',
  'Khulna',
  'Barishal',
  'Rangpur',
  'Mymensingh',
] as const;

export function exportOrdersCSV(orders: Order[], filename = 'marketflow-orders.csv'): void {
  const headers = [
    'Order ID',
    'Group ID',
    'Store ID',
    'Customer',
    'Phone',
    'Area',
    'Division',
    'Status',
    'Payment',
    'Subtotal (BDT)',
    'Shipping (BDT)',
    'Total (BDT)',
    'Commission (BDT)',
    'Date',
  ];

  const rows = orders.map((order) => [
    order.id,
    order.parentOrderGroupId,
    order.storeId,
    order.customerName,
    order.customerPhone,
    order.deliveryAddress.area,
    order.deliveryAddress.division,
    order.status,
    order.paymentMethod,
    order.subtotal,
    order.shippingFee,
    order.total,
    order.commissionAmount,
    order.createdAt,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
