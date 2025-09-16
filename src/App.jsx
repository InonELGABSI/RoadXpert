import "./App.css";
import { AlertsProvider } from "./context/AlertsContext";
import { RuntimeProvider } from "./context/RuntimeContext";
import { LocationProvider } from "./context/LocationContext";
import PWABadge from "./PWABadge.jsx";
import Router from "./Router.jsx";

function App() {
  return (
    <>
      <RuntimeProvider>
        <LocationProvider>
          <AlertsProvider>
            <Router />
            <PWABadge />
          </AlertsProvider>
        </LocationProvider>
      </RuntimeProvider>
    </>
  );
}

export default App;
