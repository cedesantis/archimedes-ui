export interface Customer {
  id?: number | string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  city?: string | null;
  status?: string | null;
}

export interface OrderProduct {
  productId: number | string;
  sku: string;
  name: string;
  unitPrice: number | string;
  quantity: number | string;
}

export interface CustomerOrder {
  id: number | string;
  customerId: number | string;
  customerName: string;
  orderDate: string;
  status: string;
  products: OrderProduct[];
}

export interface Product {
  id: number | string;
  sku: string;
  name: string;
  description: string;
  unitPrice: number | string;
  orderCount: number | string;
}

export interface WorkspaceData {
  customers: Customer[];
  orders: CustomerOrder[];
  products: Product[];
}
