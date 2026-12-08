<template>
  <v-container class="py-6" max-width="1400">
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
      <div>
        <div class="text-h4 font-weight-bold">Skenario Uji API</div>
        <div class="text-body-2 text-medium-emphasis">
          11 skenario pengujian layanan tugas beserta status code yang diharapkan.
        </div>
      </div>
      <div class="d-flex flex-wrap ga-2">
        <v-btn
          variant="tonal"
          color="secondary"
          prepend-icon="mdi-target"
          :loading="loadingTarget"
          :disabled="runningAll || !!runningNo"
          @click="muatTarget"
        >
          Muat ulang target
        </v-btn>
        <v-btn
          color="primary"
          prepend-icon="mdi-play-circle-outline"
          :disabled="!target || !!runningNo"
          :loading="runningAll"
          @click="dialogKonfirmasi = true"
        >
          Jalankan Semua
        </v-btn>
      </div>
    </div>

    <v-card class="pa-4 mb-4">
      <div class="d-flex flex-wrap align-center ga-3">
        <v-chip color="primary" variant="tonal" prepend-icon="mdi-api">
          Base URL: {{ BASE_URL }}
        </v-chip>
        <v-chip
          :color="lulus === daftar.length ? 'success' : 'grey-darken-2'"
          variant="tonal"
          prepend-icon="mdi-check-decagram-outline"
        >
          {{ lulus }}/{{ daftar.length }} lulus
        </v-chip>
        <v-chip variant="tonal" color="grey-darken-2">
          {{ dijalankan }}/{{ daftar.length }} dijalankan
        </v-chip>
        <v-spacer />
        <v-progress-linear
          :model-value="persen"
          color="primary"
          height="10"
          rounded
          style="max-width: 220px; min-width: 140px"
        />
      </div>

      <v-divider class="my-4" />

      <div v-if="loadingTarget" class="d-flex align-center ga-2 text-body-2 text-medium-emphasis">
        <v-progress-circular indeterminate size="18" width="2" />
        Mencari task berstatus "belum" untuk dijadikan target skenario...
      </div>

      <div v-else-if="target" class="d-flex flex-wrap align-center ga-2">
        <v-chip size="small" color="secondary" variant="tonal" prepend-icon="mdi-format-list-numbered">
          Task A: #{{ target.idA }} · {{ target.asA }}
        </v-chip>
        <v-chip size="small" color="secondary" variant="tonal" prepend-icon="mdi-format-list-numbered">
          Task B: #{{ target.idB }} · {{ target.asB }}
        </v-chip>
        <v-chip size="small" variant="outlined" prepend-icon="mdi-cash-limit">
          Batas biaya A: {{ formatRupiah(target.batasBiaya) }}
        </v-chip>
      </div>

      <div v-else class="text-body-2 text-error">
        Target belum tersedia. Pastikan API berjalan dan masih ada task berstatus "belum".
      </div>

      <v-alert type="warning" variant="tonal" density="comfortable" class="mt-4">
        <strong>Perhatian:</strong> endpoint update pada API ini langsung mengubah data di MySQL dan
        tidak menyediakan endpoint reset. Karena itu target dipilih otomatis dari task berstatus
        <strong>belum (0)</strong>; skenario 6, 8, dan 10 memakai Task A secara berurutan (proses →
        hasil → selesai), sedangkan skenario 7 dan 11 memakai Task B.
      </v-alert>

      <v-alert type="info" variant="tonal" density="comfortable" class="mt-3">
        Status pada <code>/task_list</code> memakai kode numerik <strong>0</strong> (belum),
        <strong>1</strong> (proses), <strong>2</strong> (selesai); tidak ada "all". Skenario 11
        tidak mencantumkan status code pada tabel; API mengembalikan <strong>422</strong>.
      </v-alert>
    </v-card>

    <v-card>
      <v-table hover>
        <thead>
          <tr class="text-no-wrap">
            <th class="text-center" style="width: 56px">No</th>
            <th style="min-width: 240px">Skenario</th>
            <th style="min-width: 340px">Request</th>
            <th class="text-center">Expected</th>
            <th class="text-center">Actual</th>
            <th class="text-center">Hasil</th>
            <th class="text-right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="s in daftar" :key="s.no">
            <td class="text-center">
              <v-avatar
                size="28"
                :color="results[s.no] ? (results[s.no].ok ? 'success' : 'error') : 'grey-lighten-2'"
                variant="tonal"
              >
                <span class="text-caption font-weight-bold">{{ s.no }}</span>
              </v-avatar>
            </td>
            <td>
              <div class="font-weight-medium text-body-2">{{ s.name }}</div>
              <div class="text-caption text-medium-emphasis">{{ s.note }}</div>
            </td>
            <td>
              <div class="d-flex align-center ga-2 mb-1">
                <v-chip
                  size="x-small"
                  label
                  :color="s.method === 'GET' ? 'blue-darken-1' : 'deep-purple-darken-1'"
                >
                  {{ s.method }}
                </v-chip>
                <span class="request-path">{{ s.path }}</span>
              </div>
              <pre v-if="s.body" class="text-caption mb-0" style="white-space: pre-wrap">{{
                JSON.stringify(s.body, null, 2)
              }}</pre>
            </td>
            <td class="text-center">
              <v-chip size="small" variant="outlined" color="primary">{{ s.expected }}</v-chip>
            </td>
            <td class="text-center">
              <v-chip v-if="results[s.no]" size="small" :color="statusColor(results[s.no].status)">
                {{ results[s.no].status || 'ERR' }}
              </v-chip>
              <span v-else class="text-medium-emphasis">—</span>
            </td>
            <td class="text-center">
              <v-chip
                v-if="results[s.no]"
                size="small"
                :color="results[s.no].ok ? 'success' : 'error'"
                :prepend-icon="results[s.no].ok ? 'mdi-check' : 'mdi-close'"
              >
                {{ results[s.no].ok ? 'Lulus' : 'Gagal' }}
              </v-chip>
              <span v-else class="text-caption text-medium-emphasis">Belum dijalankan</span>
            </td>
            <td class="text-right text-no-wrap">
              <v-btn
                size="small"
                variant="tonal"
                color="primary"
                :loading="runningNo === s.no"
                :disabled="!target || (runningAll && runningNo !== s.no)"
                @click="jalankan(s)"
              >
                Jalankan
              </v-btn>
              <v-tooltip text="Lihat respons">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon="mdi-code-json"
                    size="small"
                    variant="text"
                    class="ml-1"
                    :disabled="!results[s.no]"
                    @click="lihatRespons(s)"
                  />
                </template>
              </v-tooltip>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <v-dialog v-model="dialogKonfirmasi" max-width="520">
      <v-card>
        <v-card-title class="d-flex align-center ga-2">
          <v-icon icon="mdi-alert-outline" color="warning" />
          Jalankan semua skenario?
        </v-card-title>
        <v-card-text class="text-body-2">
          Sebelas skenario akan dijalankan berurutan terhadap API
          <strong>{{ BASE_URL }}</strong>. Skenario update akan mengubah data pada database:
          Task A menjadi <strong>selesai</strong>, Task B tetap <strong>belum</strong>.
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialogKonfirmasi = false">Batal</v-btn>
          <v-btn color="primary" @click="konfirmasiJalankanSemua">Ya, jalankan</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="dialog.show" max-width="760">
      <v-card v-if="dialog.scenario">
        <v-card-title class="d-flex align-center ga-2">
          <v-avatar size="30" color="primary" variant="tonal">
            <span class="text-caption font-weight-bold">{{ dialog.scenario.no }}</span>
          </v-avatar>
          <span class="text-subtitle-1 font-weight-bold">{{ dialog.scenario.name }}</span>
          <v-spacer />
          <v-btn icon="mdi-close" variant="text" size="small" @click="dialog.show = false" />
        </v-card-title>

        <v-divider />

        <v-card-text class="pt-4">
          <div class="text-caption text-medium-emphasis mb-1">Request</div>
          <pre class="json-preview">{{ requestPreview(dialog.scenario) }}</pre>

          <div class="text-caption text-medium-emphasis mt-4 mb-1">Response</div>
          <pre class="json-preview">{{ responsePreview(dialog.scenario) }}</pre>
        </v-card-text>

        <v-divider />
        <v-card-actions class="px-4">
          <v-chip
            v-if="results[dialog.scenario.no]"
            size="small"
            :color="results[dialog.scenario.no].ok ? 'success' : 'error'"
          >
            {{ results[dialog.scenario.no].ok ? 'Lulus' : 'Gagal' }} · expected
            {{ dialog.scenario.expected }}
          </v-chip>
          <v-spacer />
          <v-btn variant="text" @click="dialog.show = false">Tutup</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="4000" location="bottom right">
      {{ snackbar.text }}
    </v-snackbar>
  </v-container>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { apiRequest, BASE_URL } from '@/api/client'
import { buildScenarios } from '@/data/scenarios'
import { formatRupiah } from '@/utils/format'

const target = ref(null)
const loadingTarget = ref(false)
const results = reactive({})
const runningNo = ref(null)
const runningAll = ref(false)
const dialogKonfirmasi = ref(false)
const dialog = reactive({ show: false, scenario: null })
const snackbar = reactive({ show: false, text: '', color: 'success' })

const daftar = computed(() => buildScenarios(target.value ?? {}))
const dijalankan = computed(() => daftar.value.filter((s) => results[s.no]).length)
const lulus = computed(() => daftar.value.filter((s) => results[s.no]?.ok).length)
const persen = computed(() => Math.round((lulus.value / daftar.value.length) * 100))

function statusColor(status) {
  if (!status) return 'error'
  if (status >= 200 && status < 300) return 'success'
  if (status >= 400 && status < 500) return 'warning'
  return 'error'
}

function notify(text, color = 'success') {
  snackbar.text = text
  snackbar.color = color
  snackbar.show = true
}

async function muatTarget() {
  loadingTarget.value = true
  const res = await apiRequest('/task_list/2026-01-01/2026-12-31/0')
  loadingTarget.value = false

  if (!res.ok) {
    target.value = null
    notify(
      res.data?.message || 'Tidak ada task berstatus "belum" untuk dijadikan target.',
      'warning',
    )
    return false
  }

  const rows = res.data?.data ?? []
  if (!rows.length) {
    target.value = null
    notify('Tidak ada task berstatus "belum" untuk dijadikan target.', 'warning')
    return false
  }

  const taskA = rows[0]
  const taskB = rows[1] ?? rows[0]

  target.value = {
    idA: taskA.idPelaporan,
    idB: taskB.idPelaporan,
    batasBiaya: Number(taskA.batasBiaya) > 0 ? Number(taskA.batasBiaya) : 1000000,
    asA: taskA.Aset,
    asB: taskB.Aset,
  }

  return true
}

async function jalankan(s) {
  if (runningNo.value) return

  runningNo.value = s.no
  delete results[s.no]

  const res = await apiRequest(s.path, { method: s.method, body: s.body })

  results[s.no] = {
    status: res.status,
    ok: res.status === s.expected,
    message: res.data?.message || '',
    body: res.data,
    request: { method: s.method, path: s.path, body: s.body },
  }

  runningNo.value = null
  return results[s.no]
}

async function konfirmasiJalankanSemua() {
  dialogKonfirmasi.value = false

  if (runningAll.value || runningNo.value) return

  runningAll.value = true
  Object.keys(results).forEach((key) => delete results[key])

  // Ambil target baru agar skenario update memakai task yang valid.
  const siap = await muatTarget()
  if (!siap) {
    runningAll.value = false
    return
  }

  for (const s of daftar.value) {
    await jalankan(s)
  }

  runningAll.value = false

  const gagal = daftar.value.length - lulus.value
  if (gagal === 0) {
    notify(`Semua ${daftar.value.length} skenario lulus.`)
  } else {
    notify(`${gagal} skenario gagal. Periksa detail respons.`, 'warning')
  }
}

function lihatRespons(s) {
  dialog.scenario = s
  dialog.show = true
}

function requestPreview(s) {
  return JSON.stringify(
    results[s.no]?.request ?? { method: s.method, path: s.path, body: s.body },
    null,
    2,
  )
}

function responsePreview(s) {
  const res = results[s.no]
  if (!res) return 'Belum ada respons.'
  return JSON.stringify({ status: res.status, body: res.body }, null, 2)
}

onMounted(muatTarget)
</script>
