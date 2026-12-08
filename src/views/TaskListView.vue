<template>
  <v-container class="py-6" max-width="1400">
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
      <div>
        <div class="text-h4 font-weight-bold">Daftar Tugas</div>
        <div class="text-body-2 text-medium-emphasis">
          Filter laporan berdasarkan rentang tanggal dan status, lalu kelola progres perbaikan.
        </div>
      </div>
      <v-btn
        variant="tonal"
        color="primary"
        prepend-icon="mdi-refresh"
        :loading="loading"
        @click="loadTasks"
      >
        Muat ulang
      </v-btn>
    </div>

    <v-card class="pa-4 mb-4">
      <v-row dense align="start">
        <v-col cols="12" sm="6" md="3">
          <v-text-field
            v-model="filters.tgl1"
            label="Tanggal awal"
            placeholder="2026-01-01"
            hint="YYYY-MM-DD atau YYYY-MM-DD HH:mm:ss"
            persistent-hint
            clearable
            @keyup.enter="loadTasks"
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-text-field
            v-model="filters.tgl2"
            label="Tanggal akhir"
            placeholder="2026-12-31"
            hint="YYYY-MM-DD atau YYYY-MM-DD HH:mm:ss"
            persistent-hint
            clearable
            @keyup.enter="loadTasks"
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-select
            v-model="filters.status"
            :items="statusOptions"
            label="Status"
            @update:model-value="onStatusChange"
          />
        </v-col>
        <v-col cols="12" sm="6" md="3" class="d-flex ga-2">
          <v-btn color="primary" prepend-icon="mdi-magnify" :loading="loading" @click="loadTasks">
            Tampilkan
          </v-btn>
          <v-btn variant="text" @click="resetFilter">Reset filter</v-btn>
        </v-col>
      </v-row>
    </v-card>

    <v-alert
      v-if="loadError && loadError.status !== 404"
      type="error"
      variant="tonal"
      class="mb-4"
      closable
      @click:close="loadError = null"
    >
      <div class="font-weight-bold">HTTP {{ loadError.status }}</div>
      {{ loadError.message }}
      <div class="mt-2">
        <v-btn
          size="small"
          color="error"
          variant="flat"
          prepend-icon="mdi-refresh"
          :loading="loading"
          @click="loadTasks"
        >
          Coba lagi
        </v-btn>
      </div>
    </v-alert>

    <v-card v-if="loadError && loadError.status === 404" class="pa-10 text-center" variant="outlined">
      <v-icon icon="mdi-clipboard-text-search-outline" size="56" color="grey" />
      <div class="text-h6 mt-3">Daftar tugas tidak ditemukan</div>
      <div class="text-body-2 text-medium-emphasis">{{ loadError.message }}</div>
      <v-btn class="mt-4" variant="tonal" color="primary" @click="resetFilter">
        Kembali ke filter awal
      </v-btn>
    </v-card>

    <v-card v-else>
      <div class="d-flex align-center px-4 pt-4 ga-2">
        <div class="text-subtitle-1 font-weight-semibold">Hasil</div>
        <v-chip size="small" variant="tonal" color="primary">{{ tasks.length }} tugas</v-chip>
        <v-spacer />
        <v-progress-circular v-if="loading" indeterminate size="20" width="2" />
      </div>

      <v-table hover class="mt-2">
        <thead>
          <tr class="text-no-wrap">
            <th>ID</th>
            <th>Laporan</th>
            <th>Pelapor</th>
            <th>Lokasi</th>
            <th>Tanggal</th>
            <th>Status</th>
            <th>Estimasi</th>
            <th class="text-right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="!tasks.length && !loading">
            <td colspan="8" class="text-center py-10 text-medium-emphasis">
              Belum ada data. Klik "Tampilkan" untuk memuat daftar tugas.
            </td>
          </tr>
          <tr v-for="task in displayedTasks" :key="task.idPelaporan">
            <td class="text-body-2">{{ task.idPelaporan }}</td>
            <td style="min-width: 300px; max-width: 380px">
              <div class="font-weight-medium text-body-2">
                {{ task.Kategori }}
              </div>
              <div class="text-caption text-medium-emphasis text-truncate" :title="task.isiPelaporan">
                {{ task.isiPelaporan }}
              </div>
              <div class="text-caption text-medium-emphasis text-truncate" :title="task.Aset">
                <v-icon icon="mdi-laptop" size="12" class="mr-1" />{{ task.Aset }}
              </div>
            </td>
            <td style="min-width: 160px">
              <div class="text-body-2">{{ task.Pelapor }}</div>
              <div class="text-caption text-medium-emphasis">{{ task.Bagian }}</div>
            </td>
            <td class="text-body-2" style="min-width: 150px">{{ task.Lokasi }}</td>
            <td class="text-no-wrap text-body-2">{{ formatTanggal(task.tglPelaporan) }}</td>
            <td>
              <v-chip
                :color="statusMeta(task.status).color"
                size="small"
                :prepend-icon="statusMeta(task.status).icon"
              >
                {{ statusMeta(task.status).label }}
              </v-chip>
            </td>
            <td class="text-no-wrap text-body-2">{{ formatMenit(task.estimasiProses) }}</td>
            <td class="text-right text-no-wrap">
              <v-tooltip text="Detail tugas">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon="mdi-eye-outline"
                    size="small"
                    variant="text"
                    color="primary"
                    @click="openDetail(task)"
                  />
                </template>
              </v-tooltip>

              <v-tooltip text="Update status proses">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon="mdi-play-circle-outline"
                    size="small"
                    variant="text"
                    color="orange-darken-2"
                    @click="openAction('proses', task)"
                  />
                </template>
              </v-tooltip>

              <v-tooltip text="Update hasil perbaikan">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon="mdi-clipboard-check-outline"
                    size="small"
                    variant="text"
                    color="secondary"
                    @click="openAction('hasil', task)"
                  />
                </template>
              </v-tooltip>

              <v-tooltip text="Update status selesai">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon="mdi-flag-checkered"
                    size="small"
                    variant="text"
                    color="green-darken-1"
                    @click="openAction('selesai', task)"
                  />
                </template>
              </v-tooltip>
            </td>
          </tr>
        </tbody>
      </v-table>

      <v-divider />

      <div class="d-flex flex-wrap align-center ga-3 px-4 py-3">
        <div class="text-caption text-medium-emphasis">
          Menampilkan {{ rangeStart }}–{{ rangeEnd }} dari {{ tasks.length }} tugas
        </div>

        <v-spacer />

        <div class="d-flex align-center ga-2">
          <span class="text-caption text-medium-emphasis">Baris per halaman</span>
          <v-select
            v-model="perPage"
            :items="perPageOptions"
            density="compact"
            variant="outlined"
            hide-details
            style="max-width: 110px"
            @update:model-value="onPerPageChange"
          />
        </div>

        <v-pagination
          v-if="perPage !== 'all' && pageCount > 1"
          v-model="page"
          :length="pageCount"
          :total-visible="5"
          density="compact"
        />
      </div>
    </v-card>

    <TaskDetailDialog v-model="detail.show" :task-id="detail.id" />
    <TaskActionDialog
      v-model="action.show"
      :mode="action.mode"
      :task="action.task"
      @success="onActionSuccess"
    />

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3500" location="bottom right">
      {{ snackbar.text }}
    </v-snackbar>
  </v-container>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { apiRequest } from '@/api/client'
import TaskActionDialog from '@/components/TaskActionDialog.vue'
import TaskDetailDialog from '@/components/TaskDetailDialog.vue'
import { formatMenit, formatTanggal, statusMeta } from '@/utils/format'

const statusOptions = [
  { title: 'Belum', value: 0 },
  { title: 'Proses', value: 1 },
  { title: 'Selesai', value: 2 },
]

const defaultFilter = { tgl1: '2026-01-01', tgl2: '2026-12-31', status: 0 }
const filters = reactive({ ...defaultFilter })
const tasks = ref([])
const loading = ref(false)
const loadError = ref(null)
const snackbar = reactive({ show: false, text: '', color: 'success' })
const detail = reactive({ show: false, id: null })
const action = reactive({ show: false, mode: 'proses', task: null })

const page = ref(1)
const perPage = ref(10)
const perPageOptions = [
  { title: '10', value: 10 },
  { title: '25', value: 25 },
  { title: '50', value: 50 },
  { title: '100', value: 100 },
  { title: 'All', value: 'all' },
]

const pageCount = computed(() => {
  if (perPage.value === 'all') return 1
  return Math.max(1, Math.ceil(tasks.value.length / perPage.value))
})

const displayedTasks = computed(() => {
  if (perPage.value === 'all') return tasks.value
  const start = (page.value - 1) * perPage.value
  return tasks.value.slice(start, start + perPage.value)
})

const rangeStart = computed(() => {
  if (!tasks.value.length) return 0
  if (perPage.value === 'all') return 1
  return (page.value - 1) * perPage.value + 1
})

const rangeEnd = computed(() => {
  if (!tasks.value.length) return 0
  if (perPage.value === 'all') return tasks.value.length
  return Math.min(page.value * perPage.value, tasks.value.length)
})

function onPerPageChange() {
  page.value = 1
}

function onStatusChange() {
  page.value = 1
  loadTasks()
}

function notify(text, color = 'success') {
  snackbar.text = text
  snackbar.color = color
  snackbar.show = true
}

async function loadTasks() {
  loading.value = true
  loadError.value = null

  const tgl1 = encodeURIComponent(filters.tgl1 ?? '')
  const tgl2 = encodeURIComponent(filters.tgl2 ?? '')
  const res = await apiRequest(`/task_list/${tgl1}/${tgl2}/${filters.status}`)

  if (res.ok) {
    tasks.value = res.data?.data ?? []
  } else {
    tasks.value = []
    loadError.value = {
      status: res.status,
      message: res.data?.message || 'Terjadi kesalahan saat memuat data.',
    }
  }

  page.value = 1
  loading.value = false
}

function resetFilter() {
  Object.assign(filters, defaultFilter)
  loadTasks()
}

function openDetail(task) {
  detail.id = task.idPelaporan
  detail.show = true
}

function openAction(mode, task) {
  action.mode = mode
  action.task = task
  action.show = true
}

async function onActionSuccess(message) {
  notify(message || 'Data berhasil diperbarui.')
  await loadTasks()
}

onMounted(loadTasks)
</script>
