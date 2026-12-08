<template>
  <v-dialog
    :model-value="modelValue"
    max-width="720"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title class="d-flex align-center ga-2">
        <v-icon icon="mdi-clipboard-text-outline" color="primary" />
        <span>Detail Tugas</span>
        <v-spacer />
        <v-btn
          icon="mdi-close"
          variant="text"
          size="small"
          @click="emit('update:modelValue', false)"
        />
      </v-card-title>

      <v-divider />

      <v-card-text class="pt-4">
        <v-progress-linear v-if="loading" indeterminate class="mb-4" />

        <v-alert v-if="error" type="error" variant="tonal" density="comfortable">
          {{ error }}
        </v-alert>

        <template v-if="task">
          <div class="d-flex flex-wrap align-center ga-2 mb-1">
            <v-chip size="small" color="primary" variant="flat">
              #{{ task.idPelaporan }}
            </v-chip>
            <v-chip
              size="small"
              :color="statusMeta(task.status).color"
              :prepend-icon="statusMeta(task.status).icon"
            >
              {{ statusMeta(task.status).label }}
            </v-chip>
            <v-chip size="small" variant="outlined" color="grey-darken-1">
              {{ task.Kategori }}
            </v-chip>
          </div>

          <div class="text-subtitle-1 font-weight-medium mb-4">
            {{ task.Aset }} — {{ task.Lokasi }}
          </div>

          <v-row dense>
            <v-col cols="12" sm="6">
              <div class="text-caption text-medium-emphasis">Pelapor</div>
              <div class="text-body-2 mb-3">{{ task.Pelapor }} ({{ task.Bagian }})</div>
            </v-col>
            <v-col cols="12" sm="6">
              <div class="text-caption text-medium-emphasis">Lokasi</div>
              <div class="text-body-2 mb-3">{{ task.Lokasi }}</div>
            </v-col>
            <v-col cols="12" sm="6">
              <div class="text-caption text-medium-emphasis">Tanggal pelaporan</div>
              <div class="text-body-2 mb-3">{{ formatTanggal(task.tglPelaporan) }}</div>
            </v-col>
            <v-col cols="12" sm="6">
              <div class="text-caption text-medium-emphasis">Teknisi</div>
              <div class="text-body-2 mb-3">{{ task.Teknisi || 'Belum ditugaskan' }}</div>
            </v-col>
            <v-col cols="12" sm="6">
              <div class="text-caption text-medium-emphasis">Estimasi proses</div>
              <div class="text-body-2 mb-3">{{ formatMenit(task.estimasiProses) }}</div>
            </v-col>
            <v-col cols="12" sm="6">
              <div class="text-caption text-medium-emphasis">Batas biaya perbaikan</div>
              <div class="text-body-2 mb-3">{{ formatRupiah(task.batasBiaya) }}</div>
            </v-col>
            <v-col cols="12">
              <div class="text-caption text-medium-emphasis">Isi pelaporan</div>
              <div class="text-body-2 mb-3">{{ task.isiPelaporan }}</div>
            </v-col>
            <v-col cols="12" sm="6">
              <div class="text-caption text-medium-emphasis">Hasil perbaikan</div>
              <div class="text-body-2 mb-3">{{ task.hasilPerbaikan || 'Belum ada hasil perbaikan.' }}</div>
            </v-col>
            <v-col cols="12" sm="6">
              <div class="text-caption text-medium-emphasis">Tanggal perbaikan</div>
              <div class="text-body-2 mb-3">{{ formatTanggal(task.tglPerbaikan) }}</div>
            </v-col>
          </v-row>
        </template>
      </v-card-text>

      <v-divider />
      <v-card-actions class="px-4">
        <v-spacer />
        <v-btn variant="text" @click="emit('update:modelValue', false)">Tutup</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { apiRequest } from '@/api/client'
import { formatMenit, formatRupiah, formatTanggal, statusMeta } from '@/utils/format'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  taskId: { type: [Number, String], default: null },
})

const emit = defineEmits(['update:modelValue'])

const task = ref(null)
const loading = ref(false)
const error = ref('')

async function fetchDetail() {
  task.value = null
  error.value = ''

  if (props.taskId === null || props.taskId === undefined) return

  loading.value = true
  const res = await apiRequest(`/task_detail/${encodeURIComponent(props.taskId)}`)
  loading.value = false

  if (res.ok) {
    task.value = res.data?.data ?? null
  } else {
    error.value = `HTTP ${res.status} — ${res.data?.message || 'Gagal memuat detail tugas.'}`
  }
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) fetchDetail()
  },
)
</script>
