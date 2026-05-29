import { createContext } from "react";

export const ThemeContext = createContext({
  theme: "",
  setTheme: () => { },
  toggleTheme: () => { }
})

export default function ThemeProvider({ children }) {

}