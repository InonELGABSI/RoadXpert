import PWABadge from "./PWABadge.jsx";
import "./App.css";
import Router from "/Router.jsx";
import Header from "./components/Header/Header.jsx";
import WelcomePopup from "./components/WelcomePopup/WelcomePopup.jsx";

function App() {
  return (
    <>
      <div className="App">
        {/* <div className="flex items-center justify-center">
          <Header />
        </div> */}
        <div className="flex items-center justify-center h-screen">
          <Router />
          <PWABadge />
          <WelcomePopup />
        </div>
      </div>
    </>
  );
}

export default App;
