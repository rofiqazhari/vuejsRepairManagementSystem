<template>
  <v-dialog
    :model-value="modelValue"
    max-width="620"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title class="d-flex align-center ga-2">
        <v-icon :icon="meta.icon" color="primary" />
        <span>{{ meta.label }}</span>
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
        <!-- Ringkasan task -->
        <v-sheet v-if="task" class="pa-3 mb-4" rounded="lg" border>
          <div class="d-flex flex-wrap align-center ga-2 mb-2">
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
            <v-spacer />
            <span class="text-caption text-medium-emphasis">{{ task.Kategori }}</span>
          </div>

          <div class="text-subtitle-2 font-weight-bold mb-1">{{ task.Aset }}</div>
          <div class="text-body-2 summary-meta">
            {{ task.Lokasi }} · {{ task.Pelapor }} ({{ task.Bagian }})
          </div>
          <div class="text-caption text-medium-emphasis summary-meta">
            Pelaporan: {{ formatTanggal(task.tglPelaporan) }} · Estimasi
            {{ formatMenit(task.estimasiProses) }} · Batas biaya
            {{ formatRupiah(task.batasBiaya) }}
          </div>
          <div
            v-if="task.tglProses || task.tglSelesai || task.tglPerbaikan"
            class="text-caption text-medium-emphasis summary-meta mt-1"
          >
            <span v-if="task.tglProses">Proses: {{ formatTanggal(task.tglProses) }}</span>
            <span v-if="task.tglProses && (task.tglSelesai || task.tglPerbaikan)"> · </span>
            <span v-if="task.tglSelesai || task.tglPerbaikan">
              Selesai: {{ formatTanggal(task.tglSelesai || task.tglPerbaikan) }}
            </span>
          </div>
          <div class="text-body-2 summary-isi mt-2">{{ task.isiPelaporan }}</div>
        </v-sheet>

        <!-- Skenario 6-7 -->
        <template v-if="mode === 'proses'">
          <v-text-field
            v-model="form.estimasi"
            label="Estimasi waktu proses"
            type="number"
            min="0"
            suffix="menit"
            hint="Wajib diisi."
            persistent-hint
            autofocus
          />
        </template>

        <!-- Skenario 8-9 -->
        <template v-if="mode === 'hasil'">
          <v-textarea
            v-model="form.hasil"
            label="Hasil perbaikan"
            rows="3"
            auto-grow
            hint="Wajib diisi, jelaskan pekerjaan yang sudah dilakukan."
            persistent-hint
          />
          <v-text-field
            v-model="form.biaya"
            class="mt-4"
            label="Biaya perbaikan (opsional)"
            type="number"
            min="0"
            prefix="Rp"
            :hint="`Batas biaya aset ini: ${formatRupiah(batasBiaya)}`"
            persistent-hint
          />

          <div class="d-flex flex-wrap ga-2 mt-4">
            <v-btn size="small" variant="tonal" color="secondary" @click="isiContohValid">
              Isi contoh valid
            </v-btn>
            <v-btn size="small" variant="tonal" color="warning" @click="isiMelebihiBatas">
              Isi biaya melebihi batas
            </v-btn>
          </div>

          <v-alert
            v-if="biayaMelebihiBatas"
            type="warning"
            variant="tonal"
            density="compact"
            class="mt-4"
          >
            Biaya melebihi batas. Server akan menolak dengan status 422.
          </v-alert>
        </template>

        <!-- Skenario 10-11 -->
        <template v-if="mode === 'selesai'">
          <v-sheet class="pa-3 mb-3" rounded="lg" border>
            <div class="text-caption text-medium-emphasis mb-1">Hasil perbaikan</div>
            <div class="text-body-2" style="white-space: pre-wrap">
              {{ task?.hasilPerbaikan || 'Belum ada hasil perbaikan.' }}
            </div>
            <v-divider class="my-3" />
            <div class="d-flex flex-wrap ga-4 text-caption">
              <div>
                <span class="text-medium-emphasis">Tgl. proses:</span>
                <span class="font-weight-medium ml-1">{{ formatTanggal(task?.tglProses) }}</span>
              </div>
              <div>
                <span class="text-medium-emphasis">Tgl. perbaikan:</span>
                <span class="font-weight-medium ml-1">
                  {{ formatTanggal(task?.tglPerbaikan) }}
                </span>
              </div>
              <div>
                <span class="text-medium-emphasis">Tgl. selesai:</span>
                <span class="font-weight-medium ml-1">{{ formatTanggal(task?.tglSelesai) }}</span>
              </div>
            </div>
          </v-sheet>

          <v-alert type="info" variant="tonal" density="comfortable">
            Tugas hanya bisa diselesaikan jika statusnya sudah <strong>Proses</strong>.
          </v-alert>
          <v-alert
            v-if="task && statusKey(task.status) !== 'proses'"
            type="warning"
            variant="tonal"
            density="compact"
            class="mt-3"
          >
            Status task saat ini <strong>{{ statusMeta(task.status).label }}</strong>, sehingga
            permintaan akan gagal (422).
          </v-alert>
        </template>

        <v-alert
          v-if="result"
          :type="result.ok ? 'success' : 'error'"
          variant="tonal"
          class="mt-4"
          density="comfortable"
        >
          <div class="font-weight-bold">HTTP {{ result.status }}</div>
          {{ result.message }}
        </v-alert>
      </v-card-text>

      <v-card-actions class="px-4 pb-4">
        <v-btn variant="text" @click="emit('update:modelValue', false)">Tutup</v-btn>
        <v-spacer />
        <v-btn color="primary" :loading="loading" @click="kirim">Simpan</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { apiRequest } from '@/api/client'
import {
  formatMenit,
  formatRupiah,
  formatTanggal,
  MODE_META,
  statusKey,
  statusMeta,
} from '@/utils/format'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  mode: { type: String, default: 'proses' },
  task: { type: Object, default: null },
})

const emit = defineEmits(['update:modelValue', 'success'])

const form = reactive({
  estimasi: '',
  hasil: '',
  biaya: '',
})

const loading = ref(false)
const result = ref(null)
let closeTimer = null

const meta = computed(() => MODE_META[props.mode] || MODE_META.proses)

const batasBiaya = computed(() => {
  const nilai = Number(props.task?.batasBiaya)
  return Number.isFinite(nilai) && nilai > 0 ? nilai : 1000000
})

const biayaMelebihiBatas = computed(() => {
  if (props.mode !== 'hasil') return false
  const biaya = Number(form.biaya)
  return form.biaya !== '' && Number.isFinite(biaya) && biaya > batasBiaya.value
})

function isiFormDariTask() {
  const task = props.task

  form.estimasi =
    task?.estimasiProses !== null && task?.estimasiProses !== undefined
      ? String(task.estimasiProses)
      : ''

  // Tampilkan isian yang sudah pernah disimpan agar bisa diedit/dilanjutkan.
  form.hasil = task?.hasilPerbaikan ?? ''

  form.biaya =
    task?.biayaPerbaikan !== null && task?.biayaPerbaikan !== undefined
      ? String(task.biayaPerbaikan)
      : ''
}

watch(
  () => props.modelValue,
  (open) => {
    clearTimeout(closeTimer)
    if (!open) return

    result.value = null
    isiFormDariTask()
  },
)

function isiContohValid() {
  form.hasil = 'Perbaikan selesai, perangkat diuji dan berfungsi normal.'
  form.biaya = String(Math.max(1, Math.floor(batasBiaya.value / 2)))
}

function isiMelebihiBatas() {
  form.hasil = 'Penggantian komponen utama.'
  form.biaya = String(batasBiaya.value + 500000)
}

async function kirim() {
  if (!props.task || loading.value) return

  const body = { idPelaporan: props.task.idPelaporan }

  if (props.mode === 'proses') {
    // Service API mensyaratkan estimasiProses berupa string.
    body.estimasiProses = String(form.estimasi ?? '').trim()
  }

  if (props.mode === 'hasil') {
    body.hasilPerbaikan = form.hasil
    if (form.biaya !== '' && form.biaya !== null) {
      body.biayaPerbaikan = Number(form.biaya)
    }
  }

  loading.value = true
  result.value = null

  const res = await apiRequest(meta.value.endpoint, { method: 'PUT', body })

  loading.value = false
  result.value = {
    status: res.status,
    ok: res.status === 201,
    message: res.data?.message || 'Tidak ada pesan dari server.',
  }

  if (res.status === 201) {
    emit('success', res.data?.message || 'Data berhasil diperbarui.')
    closeTimer = setTimeout(() => emit('update:modelValue', false), 1200)
  }
}

onBeforeUnmount(() => clearTimeout(closeTimer))
</script>

<style scoped>
.summary-meta {
  line-height: 1.4;
}
.summary-isi {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
