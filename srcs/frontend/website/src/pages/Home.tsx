import Countdown from "../components/Home/Countdown"
import Subscription from "../components/Home/Subscription";

export default function Home() {
  return (
    <div className="pt-16">
      <div className="bg-linear-to-b from-(--color-start-gradient) to-neutral h-120 w-full flex justify-center items-center">
        <img src="/icon/qpum_temp.webp" className="h-120"></img>
      </div>
      <Countdown />
      <div className="mx-26">
        <div id="event" className="pt-20">
          <h2>L'événement</h2>
          <div className="grid grid-cols-2 gap-20">
            <div className="w-full flex flex-col">
              <h3>Réservez la date</h3>
              <div className="aura w-full">
                <div className="card bg-base-100 w-full">
                  <div className="card-body w-full">
                    <h4>28.11.2026</h4>
                    <h4>Bâtiment CE à l'EPFL</h4>
                  </div>
                </div>
              </div>
            </div>
            <Subscription />
          </div>
        </div>
        <div id="asso" className="asso pt-20">
          <h2>L'association</h2>
          <p>
            CQFD assoc de maths
          </p>
          <h3>Le comité</h3>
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
        </div>
        <div id="lastEvents" className="pt-20">
          <h2>Editions précédentes</h2>
          <h3>2024</h3>
          <div className="px-2 overflow-hidden relative">
            <div className="editionsScroll">
              <img src="/pastEditions/2024/bunny.png" />
              <img src="/pastEditions/2024/bunnyMichel.png" />
              <img src="/pastEditions/2024/dualSpaces.png" />
              <img src="/pastEditions/2024/team1.png" />
              <img src="/pastEditions/2024/winner.png" />
            </div>
          </div>
          <h3 className="pt-4">2025</h3>
          <div className="px-2 overflow-hidden relative">
            <div className="editionsScroll">
              <img src="/pastEditions/2025/lastWinner.jpg" />
              <img src="/pastEditions/2025/mc1.jpg" />
              <img src="/pastEditions/2025/roomFace1.jpg" />
              <img src="/pastEditions/2025/team1.jpg" />
              <img src="/pastEditions/2025/roomFace2.jpg" />
              <img src="/pastEditions/2025/mc2.jpg" />
              <img src="/pastEditions/2025/roomFace3.jpg" />
              <img src="/pastEditions/2025/roomBack1.jpg" />
              <img src="/pastEditions/2025/team2.jpg" />
              <img src="/pastEditions/2025/roomFace4.jpg" />
              <img src="/pastEditions/2025/team3.jpg" />
              <img src="/pastEditions/2025/roomFace5.jpg" />
              <img src="/pastEditions/2025/teachers.jpg" />
              <img src="/pastEditions/2025/roomBack2.jpg" />
              <img src="/pastEditions/2025/roomFace6.jpg" />
              <img src="/pastEditions/2025/team4.jpg" />
              <img src="/pastEditions/2025/roomFace7.jpg" />
              <img src="/pastEditions/2025/winners.jpg" />
            </div>
          </div>
        </div>
        <div id="contact" className="my-20">
          <h2>Contact</h2>
          <div className="flex">
            <div className="w-1/2">
              <h3>Contactez nous à</h3>
              <p className="w-full text-center">
                <a href="mailto:questionspourunmajorant@gmail.com" className="link-hover">questionspourunmajorant@gmail.com</a>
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
      </div >
    </div>
  );
}
