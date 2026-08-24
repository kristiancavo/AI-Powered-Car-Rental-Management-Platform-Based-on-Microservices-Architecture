import { createTheme } from '@mui/material'

const theme = createTheme({
  palette: {
    primary: {
      main: '#FF6600',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#111111',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F6F6F6',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#111111',
      secondary: '#BBBBBB',
    },
  },
  typography: {
    fontFamily: '"Segoe UI", system-ui, Arial, sans-serif',
    h4: { fontWeight: 900, letterSpacing: '-0.5px' },
    h5: { fontWeight: 900, letterSpacing: '-0.4px' },
    h6: { fontWeight: 900, letterSpacing: '-0.3px' },
  },
  shape: {
    borderRadius: 2,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'uppercase',
          fontWeight: 700,
          borderRadius: 2,
          letterSpacing: '0.5px',
        },
        containedPrimary: {
          backgroundColor: '#FF6600',
          '&:hover': { backgroundColor: '#E55A00' },
        },
        containedSecondary: {
          backgroundColor: '#111111',
          '&:hover': { backgroundColor: '#222222' },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { borderRadius: 2 },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 2 },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: { '& .MuiOutlinedInput-root': { borderRadius: 2 } },
      },
    },
  },
})

export default theme