import { FaInstagram, FaQuestion } from "react-icons/fa"
import { NavLink } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer sm:footer-horizontal bg-base-300 text-base-content p-6">
      <aside>
        <FaQuestion className="text-6xl" />
        <p>
          Question pour un MAjorant
        </p>
      </aside>

      <nav>
        <h6 className="footer-title">L'asso</h6>
        <NavLink className="link link-hover" to="aboutus">À propos de nous</NavLink>
        <NavLink className="link link-hover" to="devteam">L'équipe derrière le site</NavLink>
      </nav>
      <nav>
        <h6 className="footer-title">Réseau social</h6>
        <div className="w-full flex justify-center pt-4">
          <a className="text-xl hover:scale-110" href="https://www.instagram.com/qpum_epfl/" target="_blank">
            <FaInstagram />
          </a>
        </div>
      </nav>
      <nav>
		<h6 className="footer-title">Mentions légales</h6>
		<a className="link link-hover" href="/terms">Conditions d'utilisation</a>
		<a className="link link-hover" href="/privacy">Politique de confidentialité</a>
		<a className="link link-hover" href="/cookies">Politique relative aux cookies</a>
      </nav>
    </footer>
  );
}
