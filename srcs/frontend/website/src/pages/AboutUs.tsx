import { FaInstagram } from "react-icons/fa";

export default function AboutUs() {
  return (
    <div className="page-content">
      <h1>À propos de nous</h1>
      <h2>CQFD</h2>
      <p>Assoc de maths</p>
      <h2>Le comité</h2>
      <div className="h-120 w-full flex justify-center py-4">
        <img className="h-120" src="/comity/all.webp" />
      </div>
      <div className="h-80 flex rounded-box justify-center">
        <img src="/comity/3.webp" />
        <img src="/comity/4.webp" />
        <img src="/comity/5.webp" />
        <img src="/comity/6.webp" />
      </div>
      <div className="py-8">
        <h2>Contact</h2>
        <div className="grid grid-cols-3">
          <div className="w-full">
            <h3>Adresse email</h3>
            <p className="w-full text-center pt-4">
              <a href="mailto:qpum.epfl@epfl.ch" className="link-hover">qpum.epfl@epfl.ch</a>
            </p>
          </div>
          <div className="w-full">
            <h3>Réseau social</h3>
            <div className="w-full flex justify-center pt-4">
              <a className="text-xl scale-200 hover:scale-210" href="https://www.instagram.com/qpum_epfl/" target="_blank">
                <FaInstagram />
              </a>
            </div>
          </div>
          <div className="w-full">
            <h3>Adresse</h3>
            <p className="text-center">
              CQFD, c/o
              <br />
              EPFL FSB SMA-GE
              <br />
              MA B1 484
              <br />
              Station 8 - Bâtiment MA
              <br />
              CH - 1015 Lausanne
            </p>
          </div>
        </div>
      </div>
    </div >
  );
}