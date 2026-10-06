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
              <a href="mailto:questionspourunmajorant@gmail.com" className="link-hover ">questionspourunmajorant@gmail.com</a>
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