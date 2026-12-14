import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'

export default createVuetify({
  icons: { defaultSet: 'mdi', aliases, sets: { mdi } },
  theme: {
    themes: {
      light: {
        variables: { 'high-emphasis-opacity': 1 },
        colors: {
          primary: '#14005C',
          secondary: '#43337D',
          accent: '#01E8E8',
          highlight: '#E6FFFF',
          background: '#FFFFFF',
          'on-background': '#120B33',
          'on-surface': '#120B33',
          muted: '#625F75',
          'table-header': '#ECEAF7',
          'on-table-header': '#120B33',
          divider: '#E3E3ED',
          track: '#E2E3EB',
          'category-green': '#12873C',
          'category-yellow': '#A96100',
          'category-red': '#D31D45',
        },
      },
    },
  },
  defaults: {
    VBtn: { rounded: 'lg', variant: 'flat' },
  },
})
