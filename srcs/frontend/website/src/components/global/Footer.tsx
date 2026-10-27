import { FaInstagram, FaQuestion } from "react-icons/fa"
import { NavLink } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer sm:footer-horizontal bg-base-300 text-base-content max-lg:justify-center p-6">
      <aside>
        <FaQuestion className="text-6xl" />
        <p>
          Question pour un MAjorant
        </p>
      </aside>

      <nav className="max-lg:w-full">
        <h6 className="footer-title max-lg:w-full max-md:text-center">L'asso</h6>
        <NavLink className="link link-hover w-full max-md:text-center" to="aboutus">À propos de nous</NavLink>
        <NavLink className="link link-hover w-full max-md:text-center" to="devteam">L'équipe derrière le site</NavLink>
      </nav>
      <nav className="max-lg:w-full">
        <h6 className="footer-title max-lg:w-full max-md:text-center">Réseau social</h6>
        <div className="w-full flex justify-center pt-4">
          <a className="text-xl hover:scale-110" href="https://www.instagram.com/qpum_epfl/" target="_blank">
            <FaInstagram />
          </a>
        </div>
      </nav>
      <nav className="max-lg:w-full">
        <h6 className="footer-title max-lg:w-full max-md:text-center">Legale</h6>
        <a className="link link-hover w-full max-md:text-center" href="/terms">Terms of use</a>
        <a className="link link-hover w-full max-md:text-center" href="/privacy">Privacy policy</a>
      </nav>
    </footer>
  );
}
