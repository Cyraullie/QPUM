import { NavLink } from "react-router-dom";
import RulesContent from "../components/Info/RuleContent";

export default function Info() {
  return (
    <div className="page-content">
      <h1>Infos Pratiques</h1>
      <h2 className="mt-18">Événement</h2>
      <div className="md:grid md:grid-cols-2">
        <div>
          <h3>Date</h3>
          <p className="text-center">28.11.2026 à 11h</p>
        </div>
        <div>
          <h3>Lieu</h3>
          <p className="text-center">EPFL, bâtiment CE</p>
        </div>
      </div>
      <h2 className="mt-18">Comment accéder au lieu ?</h2>
      <div className="md:grid md:grid-cols-3">
        <div>
          <h3>Bus</h3>
          <p className="text-center">Les lignes de bus MBC :</p>
          <p>701 Saint-Sulpice VD, Parc Scientifique</p>
          <p>
            705 Ecublens Vd, EPFL (Bus) ; Ecublens VD, Argand ; Ecublens VD,
            EPFL Piccard
          </p>
          <p className="text-center">les lignes de bus TL </p>
          <p>1 Ecublens VD, EPFL/Colladon</p>
          <p>31 Ecublens VD, Argand ; Ecublens VD, UNIL-Sorge</p>
        </div>
        <div>
          <h3>Métro</h3>
          <p className="text-center">
            La ligne métro m1, arrêts UNIL-Sorge ou EPFL
          </p>
        </div>
        <div>
          <h3>Voiture</h3>
          <p className="text-center">Des parkings ?</p>
        </div>
      </div>
      <h2 className="mt-18">
        Comment s'inscrire à l'événement Questions pour un MAjorant ?
      </h2>
      <p>
        Sur la page principale{" "}
        <NavLink to={"/"} className="link-hover">
          (home)
        </NavLink>
        , vous pouvez trouver deux manières de vous inscrire selon si vous êtes
        un spectateur ou un participant.
        <br />
        <br />
        Si vous souhaitez uniquement regarder l'événement, cliquez sur le bouton
        "S'inscrire comme spectateur".
        <br />
        <br />
        Si vous souhaitez vous inscrire comme participant, cliquez sur le bouton
        "S'inscrire comme participant".
        <br />
        Une fois que vous avez cliqué sur ce bouton, il vous faut créer un
        compte si vous n'en avez pas déjà un.
        <br />
        Lorsque vous êtes connecté au site, vous pouvez créer ou rejoindre une
        équipe. Les équipes doivent contenir exactement 4 personnes.
        <br />
        Une fois une équipe rejointe ou créée, si vous êtes le leader de votre
        équipe, vous pouvez vous inscrire à autant de sessions que vous voulez.
        Les sessions sont les phases de qualifications qui permettent d'accéder
        à la finale du soir.
      </p>
      <h2 className="mt-18">Règles de Questions pour un MAjorant</h2>
      <RulesContent></RulesContent>
    </div>
  );
}
