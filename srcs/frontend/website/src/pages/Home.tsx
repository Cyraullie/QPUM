import Edition2024 from "../components/Home/Edition2024";
import Countdown from "../components/Home/Countdown";
import Edition2025 from "../components/Home/Edition2025";
import { FaInstagram } from "react-icons/fa";
import Registration from "../components/Home/Registration";

export default function Home() {
  return (
    <div className="pt-16">
      <div className="bg-linear-to-b from-(--color-start-gradient) to-neutral h-120 max-md:h-70 w-full flex justify-center items-center">
        <img src="/icon/qpum.webp" className="h-120 max-md:h-70"></img>
      </div>
      <Countdown />
      <div className="mx-26 max-md:mx-12">
        <div id="event" className="pt-20">
          <h1>L'événement</h1>
          <h2 className="py-8">
            Le grand tournoi de culture générale de l'EPFL
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 px-2 items-center">
            {/* Timeline */}
            <div className="w-full flex justify-center">
              <img
                className="w-full max-w-2xl h-auto object-contain"
                src="/timeline.png"
                alt="Timeline de l'événement QPUM"
              />
            </div>

            {/* Trailer */}
            <div className="w-full flex flex-col items-center gap-4">
              <div className="w-full max-w-sm overflow-hidden rounded-2xl shadow-xl">
                <video
                  src="/videos/QPUM_2026_Trailer_Final.mp4"
                  controls
                  autoPlay
                  playsInline
                  muted
                  loop
                  preload="metadata"
                  className="w-full h-auto object-contain bg-black"
                >
                  Ton navigateur ne supporte pas la lecture vidéo.
                </video>
              </div>
            </div>
          </div>
          <div className="md:grid md:grid-cols-2 md:gap-20">
            <div className="w-full flex flex-col">
              <h3>Réservez la date</h3>
              <div className="aura w-full">
                <div className="card bg-base-100 w-full">
                  <div className="card-body w-full">
                    <h4>28.11.2026 à 11h</h4>
                    <h4>Bâtiment CE à l'EPFL</h4>
                  </div>
                </div>
              </div>
            </div>
            <Registration />
          </div>
        </div>
      </div>
      <div id="lastEvents" className="pt-20 mx-26 max-md:mx-4">
        <h1>Editions précédentes</h1>
        <h2>2024</h2>
        <Edition2024 />
        <h3 className="pt-4">2025</h3>
        <Edition2025 />
      </div>
      <div id="contact" className="my-20">
        <h1>Contact</h1>
        <div className="md:grid md:grid-cols-3">
          <div className="w-full">
            <h3>Adresse email</h3>
            <p className="w-full text-center pt-4">
              <a href="mailto:qpum.epfl@epfl.ch" className="link-hover">
                qpum.epfl@epfl.ch
              </a>
            </p>
          </div>
          <div className="w-full max-md:pt-8">
            <h3>Réseau social</h3>
            <div className="w-full flex justify-center pt-4">
              <a
                className="text-xl scale-200 hover:scale-210"
                href="https://www.instagram.com/qpum_epfl/"
                target="_blank"
              >
                <FaInstagram />
              </a>
            </div>
          </div>
          <div className="w-full max-md:pt-8">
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
    </div>
  );
}
