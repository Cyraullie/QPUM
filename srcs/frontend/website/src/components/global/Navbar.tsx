import { useEffect, useState } from "react";
import { MdKeyboardArrowDown, MdLogin, MdLogout } from "react-icons/md";
import { NavLink } from "react-router-dom";
import { NavHashLink } from "react-router-hash-link";
import { getCurrentUser } from "../../api/auth";
import { logout } from "../../api/auth";
import type { accountT } from "../../utils/type/accountType";

export default function Navbar() {
  const [yourAccount, setYourAccount] = useState<accountT | null>(null);

  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    async function checkLogin() {
      try {
        const data = await getCurrentUser();

        setYourAccount(data);
        setLoggedIn(true);
      } catch {
        setLoggedIn(false);
      }
    }

    checkLogin();

    window.addEventListener("authChange", checkLogin);

    return () => {
      window.removeEventListener("authChange", checkLogin);
    };
  }, []);

  async function logout_caller() {
    try {
      await logout();
    } catch {}

    setLoggedIn(false);

    window.dispatchEvent(new Event("authChange"));
  }

  return (
    <div className="navbar bg-base-300 shadow-sm  min-h-16 h-16 fixed top-0 z-100">
      <div className="navbar-start">
        <NavLink
          to="/"
          className="btn-nav text-xl text-center flex items-center"
        >
          <img src="/icon/qpum2.webp" className="h-10 max-md:h-5 ml-2"></img>
          <p
            style={{ fontFamily: "DM Serif Display" }}
            className="pl-3 pt-1 whitespace-nowrap"
          >
            Questions pour un MAjorant
          </p>
        </NavLink>
      </div>
      <div className="navbar-center lg:flex">
        <ul className="menu menu-horizontal max-lg:hidden px-1">
          <li>
            <div className="dropdown dropdown-center ">
              <div tabIndex={0} role="button" className="btn-ghost">
                QPUM <MdKeyboardArrowDown className="inline" />
              </div>
              <ul
                tabIndex={-1}
                className="dropdown-content menu bg-base-300 rounded-box z-1 w-52 p-2 shadow-sm"
              >
                <li>
                  <NavHashLink to="/#event">L'événement</NavHashLink>
                </li>
                <li>
                  <NavHashLink to={"/#lastEvents"} smooth>
                    Editions précédentes
                  </NavHashLink>
                </li>
                <li>
                  <NavHashLink to={"/#contact"} smooth>
                    Contact
                  </NavHashLink>
                </li>
              </ul>
            </div>
          </li>
          {loggedIn ? (
            <>
              {yourAccount?.is_superuser || yourAccount?.is_regie ? (
                <li>
                  <NavLink to="/admin">Admin</NavLink>
                </li>
              ) : (
                <>
                  <li>
                    <NavLink to="/quiz">Quiz</NavLink>
                  </li>
                  <li>
                    <NavLink to="/team">Équipe</NavLink>
                  </li>
                </>
              )}

              <li>
                <NavLink to="/profile">Profil</NavLink>
              </li>
            </>
          ) : null}
          <li>
            <NavLink to="/info">Informations pratiques</NavLink>
          </li>
          <li>
            <NavLink to="/partners">Partenaires</NavLink>
          </li>
        </ul>
      </div>
      <div className="navbar-end">
        <div className="max-lg:hidden">
          {loggedIn ? (
            <button className="btn" onClick={logout_caller}>
              Déconnexion
            </button>
          ) : (
            <NavLink to="/login" className="btn">
              Connexion/Inscription
            </NavLink>
          )}
        </div>
        <div className="dropdown dropdown-end lg:hidden">
          <div tabIndex={0} role="button" className="btn btn-ghost lg:hidden">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {" "}
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h8m-8 6h16"
              />{" "}
            </svg>
          </div>
          <ul
            tabIndex={-1}
            className="menu menu-sm dropdown-content bg-base-300 rounded-box z-1 mt-3 w-52 p-2 shadow"
          >
            <li className="flex justify-end">
              {loggedIn ? (
                <button className="btn w-fit" onClick={logout_caller}>
                  <MdLogout fontSize={20} />
                </button>
              ) : (
                <NavLink to="/login" className="btn w-fit">
                  <MdLogin fontSize={20} />
                </NavLink>
              )}
            </li>
            <li>
              <a>QPUM</a>
              <ul className="p-2">
                <li>
                  <NavHashLink to={"/#event"} smooth>
                    L'événement
                  </NavHashLink>
                </li>
                <li>
                  <NavHashLink to={"/#lastEvents"} smooth>
                    Editions précédentes
                  </NavHashLink>
                </li>
                <li>
                  <NavHashLink to={"/#contact"} smooth>
                    Contact
                  </NavHashLink>
                </li>
              </ul>
            </li>
            {loggedIn ? (
              <>
                {yourAccount?.is_superuser || yourAccount?.is_regie ? (
                  <li>
                    <NavLink to="/admin">Admin</NavLink>
                  </li>
                ) : (
                  <>
                    <li>
                      <NavLink to="/quiz">Quiz</NavLink>
                    </li>
                    <li>
                      <NavLink to="/team">Équipe</NavLink>
                    </li>
                  </>
                )}

                <li>
                  <NavLink to="/profile">Profil</NavLink>
                </li>
              </>
            ) : null}
            <li>
              <NavLink to="/info">Informations pratiques</NavLink>
            </li>
            <li>
              <NavLink to="/partners">Partenaires</NavLink>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
