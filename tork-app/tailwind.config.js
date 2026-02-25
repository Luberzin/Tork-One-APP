/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  darkMode: 'class',
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        'tork-red': '#FF0000', //red-600 
        'tork-md-gray': '#525252', //neutral-600
        'tork-light-gray': '#CCCCCC', //gray-300fe 
        'tork-dark-gray': '#333333',
        'tork-gray-tertiary': '#E3E3E3',  
        'tork-bg-dark': '#1A1A1A',
        'tork-bg-light': '#FAFAFA',
        'tork-gray-pannel': '#EEEEEE'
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
        'roboto-bold': ['RobotoCondensed-Bold'],
        'roboto-medium':['RobotoCondensed-Medium']
      }
    },
  },
  plugins: [],
}