export interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number
  stock: number
  weight: number
  images: string[]
  category: string
  is_best_seller: boolean
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  name: string
  slug: string
  image: string | null
  is_active: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export interface Customer {
  id: string
  full_name: string
  phone: string
  email: string | null
  address: string | null
  notes: string | null
  created_at: string
}

export interface Order {
  id: string
  order_number: string
  customer_id: string | null
  customer_name: string
  customer_phone: string
  customer_email: string | null
  customer_address: string | null
  customer_notes: string | null
  province: string | null
  city: string | null
  district: string | null
  postal_code: string | null
  payment_method: string
  payment_status: string
  order_status: string
  subtotal: number
  shipping_cost: number
  discount: number
  total: number
  notes: string | null
  created_at: string
  updated_at: string
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string | null
  product_name: string
  product_image: string | null
  unit_price: number
  quantity: number
  subtotal: number
}

export interface Payment {
  id: string
  order_id: string
  method: string
  status: string
  proof_url: string | null
  proof_file_name: string | null
  verified_by: string | null
  verified_at: string | null
  rejection_reason: string | null
  created_at: string
  updated_at: string
}

export interface Shipment {
  id: string
  order_id: string
  courier: string | null
  service: string | null
  tracking_number: string | null
  estimated_delivery: string | null
  shipping_cost: number | null
  status: string
  recipient_address: string | null
  created_at: string
  updated_at: string
}

export interface StoreSettings {
  id: string
  store_name: string
  logo_url: string | null
  whatsapp: string | null
  email: string | null
  instagram: string | null
  address: string | null
  origin_address: string | null
  bank_accounts: Record<string, unknown>
  ewallet_accounts: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface AdminProfile {
  id: string
  email: string
  name: string
  role: string
  is_active: boolean
  created_at: string
}

export interface AdminLog {
  id: string
  admin_id: string
  action: string
  details: Record<string, unknown>
  ip_address: string | null
  created_at: string
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface CheckoutData {
  customer: {
    fullName: string
    whatsapp: string
    email: string
    province: string
    city: string
    district: string
    postalCode: string
    address: string
    notes?: string
  }
  paymentMethod: 'Transfer Bank' | 'E-Wallet'
  shippingMethod: {
    courier: string
    service: string
    estimatedDelivery: string
    shippingCost: number
  }
  paymentProof?: File | null
  items: {
    productId: string
    name: string
    price: number
    quantity: number
    subtotal: number
  }[]
}

export interface DashboardStats {
  totalProducts: number
  totalTransactions: number
  totalCustomers: number
  totalRevenue: number
  pendingPayments: number
  processingOrders: number
  completedOrders: number
  lowStockProducts: Product[]
}