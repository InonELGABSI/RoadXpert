import PWABadge from "./PWABadge.jsx";
import "./App.css";
import Router from "/Router.jsx";
import Header from "./components/Header/Header.jsx";
import WelcomePopup from "./components/WelcomePopup/WelcomePopup.jsx";

function App() {
  return (
    <>
      <div className="App">
        <Header />
        <Router />
        <PWABadge />
        <WelcomePopup />
      </div>
    </>
  );
}

export default App;
