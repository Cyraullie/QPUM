import { NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import type { accountT } from "../../utils/type/accountType";
import { getCurrentUser } from "../../api/auth";

export default function Registration() {
  const [yourAccount, setYourAccount] = useState<accountT | null>(null);



  useEffect(() => {
    async function checkLogin() {
      try {
        const data = await getCurrentUser();

        setYourAccount(data);
      } catch {
      }
    }
    checkLogin();
  }, []);
  return (
    <div className="flex flex-col justify-center">
      <h3>Inscription</h3>
      <div className="flex justify-between py-4">
        <div>
          <h4 className="py-2">Êtes-vous un spectateur ?</h4>
          <button className="btn"><a href="https://sysmic.ch/">S'inscrire comme spectateur</a></button>
        </div>
        {yourAccount ? (
          <></>
        ) : (
        <div>
          <h4 className="py-2">Êtes-vous un participant?</h4>
          <button className="btn"><NavLink to={"/login"}>S'inscrire comme participant</NavLink></button>
        </div>
        )}
      </div>
    </div>
  );
}