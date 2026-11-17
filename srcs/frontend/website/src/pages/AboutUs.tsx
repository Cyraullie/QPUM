import { FaInstagram } from "react-icons/fa";

export default function AboutUs() {
  return (
    <div className="page-content">
      <h1>À propos de nous</h1>
      <h2>QPUM</h2>
      <p>
        Questions pour un MAjorant est né, comme beaucoup d'idées géniales,
        d'une discussion random dans le bâtiment MA vouée à trouver des parodies
        de noms d'émissions de TV comprenant MA dedans. C'est en octobre 2022
        qu'Antoine Bessis se saisit du projet (qui n'était alors qu'un nom) et
        décide de proposer au coaching MA de l'organiser. Quelques aternoiements
        plus tard, le premier Questions pour un MAjorant se tenait le 30
        novembre 2022 avec déjà, le professeur Philippe Michel en présentateur,
        et avec un premier vainqueur, Benjamin Faltin. L'année suivante, c'est
        CQFD qui se saisit de l'évènement, dirigé par 3 organisateurs principaux
        : Antoine Bessis, Hugo Passera et Sébastien de Morsier. QPUM 2023 a lieu
        le 9 novembre 2023, et est un très grand succès : plus de 120 personnes
        assistent à l'évènement et sont là pour voir les rentrées des
        professeurs Wyss et Michel, sur de la musique, façon combat de boxe ;
        ainsi que le début du règne de Niels Willems, qui remportera également
        l'édition 2024 avec son équipe. Après ce succès, c'est avec ambition que
        l'édition 2024 est préparée. Gros budget, gros sponsors, et grosse
        affluence : 350 personnes se massent dans le CE 16 pour assister à
        l'évènement, le plus grand jamais organisé par CQFD, seulement égalé par
        le suivant, QPUM 2025, qui verra la première apparition des buzzers (les
        mêmes que dans le vrai Questions pour un Champion) dans le jeu. En 2026,
        Questions pour un MAjorant devient une entité à part entière avec un
        tout nouveau format sur une journée avec qualifications et finale sur
        scène. Le grand tournoi de culture générale de l'EPFL vous attend avec
        impatience pour sa 5ème édition, que vous soyez participants ou
        spectateurs.{" "}
      </p>
      <div>
        <h2>Le comité</h2>
        <div className="flex justify-center h-120 w-full my-8 max-md:h-80">
          <img className="h-120 max-md:h-80" src="/comity/all.webp" />
        </div>
        <div className="flex flex-wrap justify-center">
          <img src="/comity/3.webp" className="h-80" />
          <img src="/comity/4.webp" className="h-80" />
          <img src="/comity/5.webp" className="h-80" />
          <img src="/comity/6.webp" className="h-80" />
        </div>
      </div>
      <div className="py-8">
        <h2>Contact</h2>
        <div className="md:grid md:grid-cols-3">
          <div className="w-full max-md:py-4">
            <h3>Adresse email</h3>
            <p className="w-full text-center pt-4">
              <a href="mailto:qpum.epfl@epfl.ch" className="link-hover">
                qpum.epfl@epfl.ch
              </a>
            </p>
          </div>
          <div className="w-full max-md:py-4">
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
          <div className="w-full max-md:py-4">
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
