<template>
  <v-app>
    <v-app-bar flat color="primary" height="76" class="app-bar">
      <div class="d-flex align-center ga-3 pl-3 pl-md-6" style="min-width: 0">
        <v-avatar color="white" rounded="lg" size="44" class="pa-1 flex-shrink-0">
          <img
            src="@/assets/logo-rms.svg"
            alt="Logo Repair Management System"
            width="36"
            height="36"
          />
        </v-avatar>
        <div style="min-width: 0">
          <div class="text-subtitle-1 font-weight-bold text-white text-truncate" style="line-height: 1.2">
            Repair Management System
          </div>
          <div class="text-caption app-bar-subtitle d-none d-sm-block">
            Manajemen Tugas &amp; Perbaikan
          </div>
        </div>
      </div>

      <v-spacer />

      <v-tabs
        :model-value="$route.path === '/skenario' ? '' : $route.path"
        color="white"
        align-tabs="end"
        show-arrows
        class="app-bar-tabs"
      >
        <v-tab value="/" to="/">
          <v-icon start icon="mdi-format-list-checks" />
          Daftar Tugas Teknisi
        </v-tab>
      </v-tabs>

      <v-tooltip text="Skenario Uji API">
        <template #activator="{ props }">
          <v-btn
            v-bind="props"
            to="/skenario"
            icon="mdi-flask-outline"
            variant="text"
            color="white"
            class="mr-2 mr-md-5"
          />
        </template>
      </v-tooltip>
    </v-app-bar>

    <v-main>
      <router-view />
    </v-main>

    <v-footer class="justify-center bg-transparent px-4 py-3">
      <div class="text-caption text-medium-emphasis text-center">
        Repair Management System @2026 Development By Rofiq Azhari | 6026261026 | Mata Kuliah
        Pengembangan Dan Penerapan System ITS
      </div>
    </v-footer>
  </v-app>
</template>

<style>
html {
  overflow-y: auto;
}
body {
  background: #f4f7ef;
}
.app-bar-subtitle {
  color: rgba(255, 255, 255, 0.78);
}
.app-bar-tabs .v-tab {
  color: rgba(255, 255, 255, 0.82);
}
.app-bar-tabs .v-tab.v-tab--selected {
  color: #ffffff;
}
.app-bar-tabs .v-tab__slider {
  background: #ffffff;
}
.request-path {
  font-family: 'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.8rem;
  word-break: break-all;
}
.json-preview {
  font-family: 'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.78rem;
  background: #0f172a;
  color: #e2e8f0;
  padding: 12px 14px;
  border-radius: 12px;
  overflow-x: auto;
  max-height: 360px;
}
</style>
