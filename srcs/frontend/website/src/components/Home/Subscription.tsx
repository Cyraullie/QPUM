import { NavLink } from "react-router-dom";

export default function Subscription() {

  return (
    <div className="flex flex-col justify-center">
      <h3>Inscription</h3>
      <div className="flex justify-between py-4">
        <div>
          <h4 className="py-2">Êtes-vous un spectateur ?</h4>
          <button className="btn"><a href="https://sysmic.ch/">S'inscrire comme spectateur</a></button>
        </div>
        <div>
          <h4 className="py-2">Êtes-vous un participant?</h4>
          <button className="btn"><NavLink to={"/login"}>S'inscrire comme participant</NavLink></button>
        </div>
      </div>
    </div>
  );
}