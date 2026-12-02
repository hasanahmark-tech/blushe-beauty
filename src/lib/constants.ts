export const STORE_NAME = 'Blushé Beauty'
export const STORE_WHATSAPP = '081234567890'
export const STORE_EMAIL = 'blushbeauty@gmail.com'
export const STORE_INSTAGRAM = '@blushbeauty'
export const STORE_ADDRESS = 'Jl. Contoh Indah No. 123, Jakarta'

export const CATEGORIES = [
  'Lips',
  'Face',
  'Cheeks',
  'Eyes',
  'Skincare',
]

export const PAYMENT_METHODS = [
  'Transfer Bank',
  'E-Wallet',
]

export const SHIPPING_STATUS = {
  PENDING: 'Pending',
  PROCESSING: 'Processing',
  SHIPPED: 'Shipped',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
}

export const PAYMENT_STATUS = {
  PENDING: 'Pending',
  SUBMITTED: 'Submitted',
  VERIFIED: 'Verified',
  REJECTED: 'Rejected',
  REFUNDED: 'Refunded',
}

export const ORDER_STATUS = {
  AWAITING_PAYMENT: 'Awaiting Payment',
  AWAITING_VERIFICATION: 'Awaiting Verification',
  CONFIRMED: 'Confirmed',
  PROCESSING: 'Processing',
  SHIPPED: 'Shipped',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
}

export const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
export const ALLOWED_PROOF_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf']