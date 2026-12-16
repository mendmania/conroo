import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'

export const themeStorageKey = 'conroo-theme'

function savedTheme() {
  try {
    return localStorage.getItem(themeStorageKey) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export default createVuetify({
  icons: { defaultSet: 'mdi', aliases, sets: { mdi } },
  theme: {
    defaultTheme: savedTheme(),
    themes: {
      light: {
        variables: { 'high-emphasis-opacity': 1 },
        colors: {
          primary: '#3735C9',
          'on-primary': '#FFFFFF',
          'accent-soft': '#EFF0FF',
          guide: '#F5F6FF',
          secondary: '#292783',
          masthead: '#0D103C',
          background: '#F1F4FA',
          surface: '#FFFFFF',
          'on-background': '#161C39',
          'on-surface': '#161C39',
          muted: '#556381',
          divider: '#DFE5F0',
          track: '#E8EDF6',
          'category-green': '#008367',
          'category-yellow': '#AD6505',
          'category-red': '#CE3456',
          'tile-green': '#E8F8F2',
          'tile-yellow': '#FFF4DC',
          'tile-red': '#FFEBEE',
        },
      },
      dark: {
        dark: true,
        variables: { 'high-emphasis-opacity': 1 },
        colors: {
          primary: '#A9B6FF',
          'on-primary': '#0D103C',
          'accent-soft': '#2B3464',
          guide: '#20284D',
          masthead: '#0D103C',
          background: '#090E26',
          surface: '#141B38',
          'on-background': '#F1F4FF',
          'on-surface': '#F1F4FF',
          muted: '#B0BDD9',
          divider: '#303B5C',
          track: '#343F61',
          'category-green': '#47DCB6',
          'category-yellow': '#FFBF4F',
          'category-red': '#FF7996',
          'tile-green': '#183B41',
          'tile-yellow': '#453725',
          'tile-red': '#46223F',
        },
      },
    },
  },
  defaults: {
    VBtn: { rounded: 'lg', variant: 'flat' },
  },
})
