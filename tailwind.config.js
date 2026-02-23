
/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        reubik: ["Rubik-Regular", "sans-serif"],
        "reubik-bold": ["Rubik-Bold", "sans-serif"],
        "reubik-extrabold": ["Rubik-ExtraBold", "sans-serif"],
        "reubik-medium": ["Rubik-Medium", "sans-serif"],
        "reubik-light": ["Rubik-Light", "sans-serif"],
        "reubik-semibold": ["Rubik-SemiBold", "sans-serif"],
      },
      colors: {
        primary: {
          100: "#0061FF0A",
          200: "#0061FF1A",
          300: "#0061FF",
        },
        accent: {
          100: "#FBFBFD",
        },
        black: {
          DEFAILT: "#000000",
          100: "#8C8E98",
          200: "#666876",
          300:'#191d31'
        },
        danger:'#F75555'
      },
    },
  },
  plugins: [],
};
