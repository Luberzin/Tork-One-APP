/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  darkMode: 'class',
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        'tork-red': '#dc2626', //red-600
        'tork-bg-gray': '#27272a', //netrual-800
        'tork-md-gray': '#525252', //neutral-600
        'tork-light-gray': '#d1d5db', //gray-300fe 
        'tork-dark-gray': '#404040',
        'tork-gray-tertiary': '#E3E3E3'
      },
      fontFamily: {
        'saira-stencil': ['SairaStencilOne'],
        'saira-thin': ['SairaSemiCondensed-Thin'],
        'saira-extralight': ['SairaSemiCondensed-ExtraLight'],
        'saira-light': ['SairaSemiCondensed-Light'],
        'saira': ['SairaSemiCondensed-Regular'],
        'saira-medium': ['SairaSemiCondensed-Medium'],
        'saira-semibold': ['SairaSemiCondensed-SemiBold'],
        'saira-bold': ['SairaSemiCondensed-Bold'],
        'saira-extrabold': ['SairaSemiCondensed-ExtraBold'],
        'saira-black': ['SairaSemiCondensed-Black'],
      }
    },
  },
  plugins: [],
}