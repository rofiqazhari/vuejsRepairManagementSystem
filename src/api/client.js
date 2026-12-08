// Kosong = memakai path relatif (diteruskan proxy Vite ke API saat development).
const API_BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/+$/, '')

// URL lengkap hanya untuk ditampilkan di UI.
const BASE_URL = API_BASE || 'http://127.0.0.1:2026'

export { BASE_URL }

/**
 * Memanggil API dan selalu mengembalikan bentuk yang seragam:
 * { status, ok, data, networkError }
 */
export async function apiRequest(path, { method = 'GET', body } = {}) {
  const options = { method, headers: { Accept: 'application/json' } }

  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  }

  try {
    const response = await fetch(`${API_BASE}${path}`, options)
    const text = await response.text()

    let data = null
    if (text) {
      try {
        data = JSON.parse(text)
      } catch {
        data = {
          success: false,
          message: `Respons tidak valid dari server (HTTP ${response.status}).`,
        }
      }
    }

    // Vite mengembalikan 502/503/504 saat API tujuan tidak dapat dihubungi.
    if ([502, 503, 504].includes(response.status)) {
      data = {
        success: false,
        message: `API di ${BASE_URL} tidak dapat dihubungi (HTTP ${response.status}). Pastikan server API sudah berjalan, lalu klik "Coba lagi".`,
      }
    }

    return { status: response.status, ok: response.ok, data }
  } catch (error) {
    return {
      status: 0,
      ok: false,
      data: {
        success: false,
        message: `Tidak dapat terhubung ke API di ${BASE_URL}. Pastikan server backend sudah berjalan (npm run dev di folder backend).`,
      },
      networkError: error,
    }
  }
}
