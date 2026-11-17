import { FaInstagram } from "react-icons/fa";
import { NavLink } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer sm:footer-horizontal bg-base-300 text-base-content max-md:justify-center p-6">
      <aside className="max-md:w-full">
        <div className="max-md:w-full max-md:flex max-md:flex-col max-md:items-center">
          <img src="/icon/qpum2.webp" className="h-20 max-md:h-20"></img>
          <p>Questions pour un MAjorant</p>
        </div>
      </aside>

      <nav className="max-lg:w-full">
        <h6 className="footer-title max-lg:w-full max-md:text-center">
          L'asso
        </h6>
        <NavLink
          className="link link-hover w-full max-md:text-center"
          to="aboutus"
        >
          À propos de nous
        </NavLink>
        <NavLink
          className="link link-hover w-full max-md:text-center"
          to="devteam"
        >
          L'équipe derrière le site
        </NavLink>
      </nav>
      <nav className="max-lg:w-full">
        <h6 className="footer-title max-lg:w-full max-md:text-center">
          Réseau social
        </h6>
        <div className="w-full flex justify-center pt-4">
          <a
            className="text-xl hover:scale-110"
            href="https://www.instagram.com/qpum_epfl/"
            target="_blank"
          >
            <FaInstagram />
          </a>
        </div>
      </nav>
      <nav className="max-lg:w-full">
        <h6 className="footer-title max-lg:w-full max-md:text-center">
          Mentions légales
        </h6>
        <a className="link link-hover w-full max-md:text-center" href="/terms">
          Conditions d'utilisation
        </a>
        <a
          className="link link-hover w-full max-md:text-center"
          href="/privacy"
        >
          Politique de confidentialité
        </a>
        <a
          className="link link-hover w-full max-md:text-center"
          href="/cookies"
        >
          Politique relative aux cookies
        </a>
      </nav>
    </footer>
  );
}
