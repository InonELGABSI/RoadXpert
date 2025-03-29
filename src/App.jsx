import PWABadge from "./PWABadge.jsx";
import "./App.css";
import Router from "/Router.jsx";
import Header from "./components/Header/Header.jsx";

function App() {
  return (
    <>
      <div className="App">
        <Header />
        <Router />
        <PWABadge />
      </div>
    </>
  );
}

export default App;
