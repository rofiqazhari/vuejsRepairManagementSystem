const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

export function formatRupiah(value) {
  if (value === null || value === undefined || value === '') return '—'
  return rupiah.format(Number(value))
}

export function formatMenit(value) {
  if (value === null || value === undefined || value === '') return '—'
  if (value < 60) return `${value} menit`
  const jam = Math.floor(value / 60)
  const sisa = value % 60
  return sisa ? `${jam} jam ${sisa} menit` : `${jam} jam`
}

/** tglPelaporan/tglPerbaikan dikirim API sebagai ISO string (UTC). */
export function formatTanggal(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export const STATUS_META = {
  belum: { label: 'Belum', color: 'blue-grey', icon: 'mdi-inbox-outline' },
  proses: { label: 'Proses', color: 'orange-darken-2', icon: 'mdi-progress-wrench' },
  selesai: { label: 'Selesai', color: 'green-darken-1', icon: 'mdi-check-circle-outline' },
}

const STATUS_KEY = {
  0: 'belum',
  1: 'proses',
  2: 'selesai',
  belum: 'belum',
  proses: 'proses',
  selesai: 'selesai',
}

const STATUS_CODE = { belum: 0, proses: 1, selesai: 2 }

/** Normalisasi status (angka maupun label) menjadi label internal. */
export function statusKey(status) {
  if (status === null || status === undefined) return ''
  return STATUS_KEY[String(status).toLowerCase()] ?? String(status)
}

/** Kode numerik status: 0=belum, 1=proses, 2=selesai. */
export function statusCode(status) {
  const key = statusKey(status)
  return STATUS_CODE[key] ?? status
}

export function statusMeta(status) {
  return (
    STATUS_META[statusKey(status)] || {
      label: status,
      color: 'grey',
      icon: 'mdi-help-circle-outline',
    }
  )
}

export const MODE_META = {
  proses: {
    label: 'Update Status Proses',
    icon: 'mdi-play-circle-outline',
    endpoint: '/task/update_status_proses',
  },
  hasil: {
    label: 'Update Hasil Perbaikan',
    icon: 'mdi-clipboard-check-outline',
    endpoint: '/task/update_hasil',
  },
  selesai: {
    label: 'Update Status Selesai',
    icon: 'mdi-flag-checkered',
    endpoint: '/task/update_status_selesai',
  },
}
