import { NavLink } from "react-router-dom"
import RulesContent from "../components/Info/RuleContent";

export default function Info() {
  return (
    <div className="page-content">
      <h1>Infos Pratiques</h1>
      <h2 className="mt-8">Événement</h2>
      <div className="grid grid-cols-2">
        <h3>Date</h3>
        <h3>Lieu</h3>
        <p className="text-center">28.11.2026 à 11h</p>
        <p className="text-center">EPFL, bâtiment CE</p>
      </div>
      <h2 className="mt-8">Comment accéder au lieu ?</h2>
      <div className="grid grid-cols-3">
        <h3>Bus</h3>
        <h3>Métro</h3>
        <h3>Voiture</h3>
        <p className="text-center">Les lignes de bus MBC 701 et 705, les lignes de bus TL 1 et 31</p>
        <p className="text-center">La ligne métro m1, arrêt unil sorge / epfl</p>
        <p className="text-center">Des parkings ?</p>
      </div>
      <h2 className="mt-8">Comment s'inscrire à l'événement Questions pour un MAjorant ?</h2>
      <p>Sur la page principale <NavLink to={"/"} className="link-hover">(home)</NavLink>, vous pouvez trouver deux manières de vous inscrire selon si vous êtes un spectateur ou un participant.
        <br />
        <br />
        Si vous souhaitez uniquement regarder l'événement, cliquez sur le bouton "S'inscrire comme spectateur".
        <br />
        <br />
        Si vous souhaitez vous inscrire comme participant, cliquez sur le bouton "S'inscrire comme participant".
        <br />
        Une fois que vous avez cliqué sur ce bouton, il vous faut créer un compte si vous n'en avez pas déjà un.
        <br />
        Lorsque vous êtes connecté au site, vous pouvez créer ou rejoindre une équipe. Les équipes doivent contenir exactement 4 personnes.
        <br />
        Une fois une équipe rejointe ou créée, si vous êtes le leader de votre équipe, vous pouvez vous inscrire à autant de sessions que vous voulez. Les sessions sont les phases de qualifications qui permettent d'accéder à la finale du soir.
      </p>
      <h2 className="mt-8">Règles de Questions pour un MAjorant</h2>
		<RulesContent></RulesContent>
    </div >
  );
}
