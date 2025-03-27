import PWABadge from "./PWABadge.jsx";
import "./App.css";
import Router from "/Router.jsx";
import Header from "./components/Header/Header.jsx";

function App() {
  return (
    <>
      <Header />
      <Router />
      <PWABadge />
    </>
  );
}

export default App;
