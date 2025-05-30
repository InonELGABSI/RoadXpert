import "./App.css";
import { AlertsProvider } from "./context/AlertsContext";
import PWABadge from "./PWABadge.jsx";
import Router from "/Router.jsx";

function App() {
  return (
    <>
      <AlertsProvider>
        <Router />
        <PWABadge />
        {/* <WelcomePopup /> */}
      </AlertsProvider>
    </>
  );
}

export default App;
