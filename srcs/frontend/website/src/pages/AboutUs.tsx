import { FaInstagram } from "react-icons/fa";

export default function AboutUs() {
  return (
    <div className="page-content">
      <h1>À propos de nous</h1>
      <h2>CQFD</h2>
      <p>Assoc de maths</p>
      <h2>Le comité</h2>
      <div className="h-80 carousel rounded-box">
        <div className="carousel-item">
          <img src="/comity/welcome.jpg" />
        </div>
        <div className="carousel-item">
          <img src="/comity/all.jpg" />
        </div>
        <div className="carousel-item">
          <img src="/comity/presLogSponso.jpg" />
        </div>
        <div className="carousel-item">
          <img src="/comity/it.jpg" />
        </div>
        <div className="carousel-item">
          <img src="/comity/animDeco.jpg" />
        </div>
        <div className="carousel-item">
          <img src="/comity/designCommStaffCat.jpg" />
        </div>
      </div>
      <div className="py-8">
        <h2>Contact</h2>
        <div className="flex">
          <div className="w-1/2">
            <h3>Contactez nous à</h3>
            <p className="w-full text-center">
              <a href="mailto:qpum.epfl@epfl.ch" className="link-hover">qpum.epfl@epfl.ch</a>
              <a className="text-xl hover:scale-110" href="https://www.instagram.com/qpum_epfl/" target="_blank">
                <FaInstagram />
              </a>
            </p>
          </div>
          <p className="text-center w-1/2">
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
  );
}