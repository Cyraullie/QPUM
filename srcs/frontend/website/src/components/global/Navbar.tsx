import { NavLink } from "react-router-dom";

export default function Navbar() {
  return (
    <div className="navbar bg-base-100 shadow-sm">
      <div className="navbar-start">
        <div className="dropdown">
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
            className="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow"
          >
            <li>
              <NavLink to="/info">Informations</NavLink>
            </li>
            <li>
              <a>Parent</a>
              <ul className="p-2">
                <li>
                  <a>Submenu 1</a>
                </li>
                <li>
                  <a>Submenu 2</a>
                </li>
              </ul>
            </li>
            <li>
              <a>Item 3</a>
            </li>
          </ul>
        </div>
        <a className="btn btn-ghost text-xl">Question pour un majorant</a>
      </div>
      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal px-1">
          <li>
            <details>
			<summary>
			<NavLink to="/">
			  QPUM
			  </NavLink>
			  </summary>
              <ul className="p-2 bg-base-100 w-40 z-1">
                <li>
                  <NavLink to="/">L'événement</NavLink>
                </li>
                <li>
                  <NavLink to={{ pathname: "/", hash: "#asso" }} viewTransition>
                    L'association
                  </NavLink>
                  <a href="/#asso">Test</a>{" "}
                  {/* TODO: Maybe install react-router-hash-link for working ?*/}
                </li>
              </ul>
            </details>
          </li>
          <li>
            <NavLink to="/info">Informations pratiques</NavLink>
          </li>
          <li>
            <NavLink to="partners">Partenaires</NavLink>
          </li>
        </ul>
      </div>
      <div className="navbar-end">
        <NavLink to="/login" className="btn">
          Connexion/Inscription
        </NavLink>
      </div>
    </div>
  );
}
