export const colors = {
  bg: '#0a0e1a',
  bgGradient: ['#0a0e1a', '#141824', '#1a1f2e'],
  card: 'rgba(25, 32, 48, 0.6)',
  cardHover: 'rgba(30, 37, 53, 0.8)',
  border: 'rgba(80, 100, 140, 0.2)',
  borderBright: 'rgba(100, 150, 255, 0.3)',
  text: '#e8edf5',
  textMuted: 'rgba(200, 210, 230, 0.65)',
  primary: '#1ed760',
  primaryDark: '#169c46',
  secondary: '#5b8ff9',
  accent: '#c77dff',
  danger: '#ff5757',
  yellow: '#ffd60a',
  overlay: 'rgba(10, 14, 26, 0.85)'
};

export const spacing = (n) => n * 8;

export const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.4,
  shadowRadius: 20,
  shadowOffset: { width: 0, height: 8 },
  elevation: 10,
};

export const glassEffect = {
  backgroundColor: colors.card,
  borderColor: colors.border,
  borderWidth: 1,
  backdropFilter: 'blur(12px)',
};

export const animations = {
  spring: { tension: 120, friction: 14 },
  timing: { duration: 300 },
};
