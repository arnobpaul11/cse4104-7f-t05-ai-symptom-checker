// Tokens from design/00_design_system.png:
// primary teal-700 #0F766E, dark teal-800 #115E59, light teal-100 #CCFBF1, text slate-900,
// muted slate-500, border slate-300, background slate-100, self-care green-600, see-doctor amber-700, emergency red-600.
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '"Noto Sans Bengali"', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'],
      },
      borderRadius: { card: '14px' },
      minHeight: { touch: '40px' },
    },
  },
  plugins: [],
};
