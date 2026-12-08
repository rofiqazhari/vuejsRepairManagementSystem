import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

export default createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          primary: '#5F7F5B',
          secondary: '#4F6B4B',
          surface: '#FFFFFF',
          background: '#F4F7EF',
          error: '#B3564B',
          success: '#4F7A4A',
          warning: '#B9853D',
          info: '#6E8B74',
        },
      },
    },
  },
  defaults: {
    VBtn: { rounded: 'lg' },
    VCard: { rounded: 'xl' },
    VTextField: { variant: 'outlined', density: 'comfortable' },
    VSelect: { variant: 'outlined', density: 'comfortable' },
    VTextarea: { variant: 'outlined' },
  },
})
