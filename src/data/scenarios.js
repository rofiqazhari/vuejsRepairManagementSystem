/**
 * 11 skenario uji sesuai tabel pengujian, disesuaikan dengan kontrak API
 * nodejsAPIservicesRofiq (base URL http://127.0.0.1:2026).
 *
 * Catatan penting:
 * - Parameter status pada /task_list memakai kode numerik: 0=belum,
 *   1=proses, 2=selesai. Tidak ada nilai "all".
 * - idPelaporan diambil otomatis dari task berstatus "belum" (0) agar skenario
 *   update selalu punya target yang valid.
 * - Skenario 6, 8, 10 memakai task A (berurutan), skenario 7 dan 11 memakai
 *   task B yang tetap berstatus belum.
 * - Batas biaya mengikuti aset task A, sehingga biaya valid = 50% batas dan
 *   biaya melebihi batas = batas + Rp 500.000.
 * - Endpoint update hasil perbaikan bernama /task/update_hasil dan
 *   estimasiProses wajib dikirim sebagai string.
 */
export function buildScenarios({ idA = ':id', idB = ':id', batasBiaya = 1000000 } = {}) {
  const batas = Number(batasBiaya) || 1000000
  const biayaValid = Math.max(1, Math.floor(batas / 2))
  const biayaMelebihi = batas + 500000

  return [
    {
      no: 1,
      name: 'Get list task',
      method: 'GET',
      path: '/task_list/2026-01-01/2026-12-31/0',
      expected: 200,
      note: 'Status 0 (belum) pada rentang 2026.',
    },
    {
      no: 2,
      name: 'Get list task not found',
      method: 'GET',
      path: '/task_list/2025-01-01/2025-01-31/0',
      expected: 404,
      note: 'Rentang 2025 tanpa data.',
    },
    {
      no: 3,
      name: 'Get list task with wrong format date',
      method: 'GET',
      path: '/task_list/01-12-2026/31-12-2026/0',
      expected: 400,
      note: 'Format DD-MM-YYYY ditolak.',
    },
    {
      no: 4,
      name: 'Get detail task',
      method: 'GET',
      path: `/task_detail/${idA}`,
      expected: 200,
      note: 'Task A berstatus belum.',
    },
    {
      no: 5,
      name: 'Get detail task not found',
      method: 'GET',
      path: '/task_detail/999999',
      expected: 404,
      note: 'ID tidak ada di database.',
    },
    {
      no: 6,
      name: 'Update status=proses',
      method: 'PUT',
      path: '/task/update_status_proses',
      body: { idPelaporan: idA, estimasiProses: '120' },
      expected: 201,
      note: 'estimasiProses dikirim sebagai string.',
    },
    {
      no: 7,
      name: 'Update status=proses tanpa estimasi waktu proses',
      method: 'PUT',
      path: '/task/update_status_proses',
      body: { idPelaporan: idB },
      expected: 422,
      note: 'estimasiProses tidak dikirim.',
    },
    {
      no: 8,
      name: 'Update hasil perbaikan',
      method: 'PUT',
      path: '/task/update_hasil',
      body: {
        idPelaporan: idA,
        hasilPerbaikan:
          'Perbaikan selesai, perangkat diuji dan berfungsi normal.',
        biayaPerbaikan: biayaValid,
      },
      expected: 201,
      note: `Biaya ${biayaValid} di bawah batas ${batas}.`,
    },
    {
      no: 9,
      name: 'Update hasil perbaikan dengan biaya melebihi batas',
      method: 'PUT',
      path: '/task/update_hasil',
      body: {
        idPelaporan: idA,
        hasilPerbaikan: 'Penggantian komponen utama.',
        biayaPerbaikan: biayaMelebihi,
      },
      expected: 422,
      note: `Biaya ${biayaMelebihi} melebihi batas ${batas}.`,
    },
    {
      no: 10,
      name: 'Update status=selesai',
      method: 'PUT',
      path: '/task/update_status_selesai',
      body: { idPelaporan: idA },
      expected: 201,
      note: 'Task A sudah berstatus proses.',
    },
    {
      no: 11,
      name: 'Update status=selesai gagal (status belum proses)',
      method: 'PUT',
      path: '/task/update_status_selesai',
      body: { idPelaporan: idB },
      expected: 422,
      note: 'Task B masih belum. Status code kosong pada tabel; API memakai 422.',
    },
  ]
}
