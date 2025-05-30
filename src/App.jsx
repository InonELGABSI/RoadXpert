import "./App.css";
import { AlertsProvider } from "./context/AlertsContext";
import { RuntimeProvider } from "./contexts/RuntimeContext";
import { LocationProvider } from "./contexts/LocationContext";
import PWABadge from "./PWABadge.jsx";
import Router from "/Router.jsx";

function App() {
  return (
    <>
      <RuntimeProvider>
        <LocationProvider>
      <AlertsProvider>
        <Router />
        <PWABadge />
        {/* <WelcomePopup /> */}
      </AlertsProvider>
        </LocationProvider>
      </RuntimeProvider>
    </>
  );
}

export default App;
