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
      } catch { }
    }
    checkLogin();
  }, []);
  return (
    <div className={(yourAccount ? "" : "md:grid md:grid-cols-2") + " max-md:pt-8"}>
      <div className="col-span-2">
        <h3>Inscription</h3>
      </div>
      <div>
        <h4 className="py-2">Voulez vous assister à la finale ?</h4>
        <p className="py-2 text-center">NB: Même en tant que participant, l'inscription est obligatoire.</p>
        <div className="w-full flex justify-center">
          <button className="btn md:max-xl:max-w-30 h-auto p-2 whitespace-normal">
            <a href="https://pretix.eu/questionspourunmajorant/xmncg/">
              <p>S'inscrire comme spectateur</p>
            </a>
          </button>
        </div>
      </div>
      {yourAccount ? (
        <></>
      ) : (
        <div className="max-md:pt-4">
          <h4 className="py-2">Êtes-vous un participant?</h4>
          <div className="w-full flex justify-center">
            <button className="btn md:max-xl:max-w-30 h-auto p-2 whitespace-normal">
              <NavLink to={"/login"}>S'inscrire comme participant</NavLink>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
