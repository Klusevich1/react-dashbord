import { ThemeProvider } from "./context/ThemeContext";
import { Dashboard } from "./components/Dashboard/Dashboard";

export default function App() {
  return (
    <ThemeProvider>
      <a className="skip-link" href="#main-content">
        К основному содержимому
      </a>
      <Dashboard />
    </ThemeProvider>
  );
}
