import "./App.css";
import WelcomePopup from "./components/WelcomePopup/WelcomePopup.jsx";
import PWABadge from "./PWABadge.jsx";
import Router from "/Router.jsx";

function App() {
  return (
    <>
      <Router />
      <PWABadge />
      {/* <WelcomePopup /> */}
    </>
  );
}

export default App;
