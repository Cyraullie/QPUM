import { FaQuestion } from "react-icons/fa"

export default function Footer() {
  return (
    <footer className="footer sm:footer-horizontal bg-base-300 text-base-content p-10">
      <aside>
        {/* <svg */}
        {/*   width="50" */}
        {/*   height="50" */}
        {/*   viewBox="0 0 24 24" */}
        {/*   xmlns="http://www.w3.org/2000/svg" */}
        {/*   fillRule="evenodd" */}
        {/*   clipRule="evenodd" */}
        {/*   className="fill-current" */}
        {/* > */}
        {/*   <path d="M22.672 15.226l-2.432.811.841 2.515c.33 1.019-.209 2.127-1.23 2.456-1.15.325-2.148-.321-2.463-1.226l-.84-2.518-5.013 1.677.84 2.517c.391 1.203-.434 2.542-1.831 2.542-.88 0-1.601-.564-1.86-1.314l-.842-2.516-2.431.809c-1.135.328-2.145-.317-2.463-1.229-.329-1.018.211-2.127 1.231-2.456l2.432-.809-1.621-4.823-2.432.808c-1.355.384-2.558-.59-2.558-1.839 0-.817.509-1.582 1.327-1.846l2.433-.809-.842-2.515c-.33-1.02.211-2.129 1.232-2.458 1.02-.329 2.13.209 2.461 1.229l.842 2.515 5.011-1.677-.839-2.517c-.403-1.238.484-2.553 1.843-2.553.819 0 1.585.509 1.85 1.326l.841 2.517 2.431-.81c1.02-.33 2.131.211 2.461 1.229.332 1.018-.21 2.126-1.23 2.456l-2.433.809 1.622 4.823 2.433-.809c1.242-.401 2.557.484 2.557 1.838 0 .819-.51 1.583-1.328 1.847m-8.992-6.428l-5.01 1.675 1.619 4.828 5.011-1.674-1.62-4.829z"></path> */}
        {/* </svg> */}
		<FaQuestion className="text-6xl"/>
        <p>
          Question pour un Majorant
          <br />
          association étudiante de l'EPFL
        </p>
      </aside>
      <nav>
        <h6 className="footer-title">L'équipe derrière le site</h6>
        <a
          className="link link-hover"
          href="https://github.com/neoo-n"
          target="_blank"
        >
          Dana (Frontend, Respo)
        </a>
        <a
          className="link link-hover"
          href="https://github.com/Sobell13"
          target="_blank"
        >
          Alexandre (Aka l'autre Alex, backend, respo)
        </a>
        <a
          className="link link-hover"
          href="https://github.com/LPittet1"
          target="_blank"
        >
          Loic (backend)
        </a>
        <a
          className="link link-hover"
          href="https://github.com/Cyraullie"
          target="_blank"
        >
          Cyril (backend)
        </a>
        <a
          className="link link-hover"
          href="https://github.com/Kenviro"
          target="_blank"
        >
          Kilian (backend)
        </a>
        <a
          className="link link-hover"
          href="https://github.com/Crealex"
          target="_blank"
        >
          Alexandre (aka Alex l'original, frontend)
        </a>
      </nav>
      <nav>
        <h6 className="footer-title">L'asso</h6>
        <a className="link link-hover">À propos de nous</a>
        <a className="link link-hover">Contact</a>
        <a className="link link-hover">Les membres</a>
      </nav>
      <nav>
        <h6 className="footer-title">Legale</h6>
        <a className="link link-hover">Terms of use</a>
        <a className="link link-hover">Privacy policy</a>
        <a className="link link-hover">Cookie policy</a>
      </nav>
    </footer>
  );
}
