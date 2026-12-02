import { z } from 'zod'

export const customerSchema = z.object({
  fullName: z.string().min(5, 'Nama lengkap wajib diisi'),
  whatsapp: z.string().min(10, 'Nomor WhatsApp wajib diisi'),
  email: z.string().email('Email tidak valid'),
  province: z.string().min(2, 'Provinsi wajib diisi'),
  city: z.string().min(2, 'Kota/Kabupaten wajib diisi'),
  district: z.string().min(2, 'Kecamatan wajib diisi'),
  postalCode: z.string().min(5, 'Kode pos wajib diisi'),
  address: z.string().min(10, 'Alamat lengkap wajib diisi'),
  notes: z.string().optional(),
})

export const paymentMethodSchema = z.enum(['Transfer Bank', 'E-Wallet'])

export const orderItemSchema = z.object({
  productId: z.string(),
  name: z.string(),
  price: z.number().positive(),
  quantity: z.number().int().positive().min(1),
  subtotal: z.number().positive(),
})

export const customerInformationSchema = z.object({
  fullName: z.string().min(5),
  whatsapp: z.string().min(10),
  email: z.string().email(),
  province: z.string().min(2),
  city: z.string().min(2),
  district: z.string().min(2),
  postalCode: z.string().min(5),
  address: z.string().min(10),
  notes: z.string().optional(),
})

export const paymentProofSchema = z.object({
  file: z.any().refine((file) => {
    if (!file) return false
    const type = file.type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf']
    return allowedTypes.includes(type)
  }, 'File tipe tidak diizinkan'),
  fileName: z.string(),
  fileSize: z.number().refine((size) => size <= 5 * 1024 * 1024, 'Maksimal 5MB'),
})

export const shippingMethodSchema = z.object({
  courier: z.string().min(1),
  service: z.string().min(1),
  estimatedDelivery: z.string(),
  shippingCost: z.number().positive(),
})

export const checkoutSchema = z.object({
  customer: customerSchema,
  paymentMethod: paymentMethodSchema,
  shippingMethod: shippingMethodSchema,
  paymentProof: z.any().optional(),
})

export const orderSchema = z.object({
  customer: customerSchema,
  paymentMethod: paymentMethodSchema,
  shippingMethod: shippingMethodSchema,
  paymentProof: z.any().optional(),
  items: z.array(orderItemSchema),
})