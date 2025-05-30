import "./App.css";
import { AlertsProvider } from "./context/AlertsContext";
import { RuntimeProvider } from "./contexts/RuntimeContext";
import PWABadge from "./PWABadge.jsx";
import Router from "/Router.jsx";

function App() {
  return (
    <>
      <RuntimeProvider>
        <AlertsProvider>
          <Router />
          <PWABadge />
          {/* <WelcomePopup /> */}
        </AlertsProvider>
      </RuntimeProvider>
    </>
  );
}

export default App;
