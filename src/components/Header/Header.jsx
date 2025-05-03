import { useNavigate } from "react-router";
import "./Header.css";

const Header = () => {
  const navigate = useNavigate();
  return (
    <div className="absolute top-0 mx-auto text-center z-1">
      <div
        onClick={() => navigate("/")}
        className="mt-4 text-4xl tracking-in-contract-bck"
      >
        RoadXpert
      </div>
      <p className="text-lg">Ride Safe, Drive Safe, Stay Safe. </p>
    </div>
  );
};

export default Header;
