export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@blushebeauty.com'
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'

export async function verifyAdminCredentials(
  email: string,
  password: string
): Promise<boolean> {
  // Satu akun admin tunggal. Cocokkan dengan env atau default.
  if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
    return false
  }
  return true
}

export function isAdminSession(session: unknown): boolean {
  return !!session
}
