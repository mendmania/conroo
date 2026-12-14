import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'

export default createVuetify({
  icons: { defaultSet: 'mdi', aliases, sets: { mdi } },
  theme: {
    themes: {
      light: {
        colors: {
          primary: '#14005C',
          secondary: '#43337D',
          accent: '#01E8E8',
          highlight: '#E6FFFF',
          background: '#FFFFFF',
          'on-background': '#120B33',
          'on-surface': '#120B33',
          muted: '#625F75',
          'table-header': '#F0EEF8',
          divider: '#E3E3ED',
          track: '#E2E3EB',
          'category-green': '#08785D',
          'category-yellow': '#A15C00',
          'category-red': '#BF3450',
        },
      },
    },
  },
  defaults: {
    VBtn: { rounded: 'lg', variant: 'flat' },
  },
})
