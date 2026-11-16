import { LegalPage, Section, List } from "../components/Legal/LegalPage";
import { legalInfo } from "../utils/legalInfo";

const cookies = [
  {
    name: "access_token",
    purpose: "Vous identifie auprès du serveur pendant votre session.",
    duration: "2 heures",
  },
  {
    name: "refresh_token",
    purpose:
      "Permet de renouveler votre connexion sans ressaisir votre mot de passe.",
    duration: "1 jour",
  },
];

export default function CookiePolicy() {
  return (
    <LegalPage title="Politique des cookies">
      <Section title="1. Qu'est-ce qu'un cookie ?">
        <p>
          Un cookie est un petit fichier enregistré dans votre navigateur par un
          site. Il permet notamment de reconnaître un utilisateur connecté d'une
          page à l'autre.
        </p>
      </Section>

      <Section title="2. Les cookies que nous utilisons">
        <p>
          {legalInfo.siteName} n'utilise que des cookies strictement nécessaires
          à la connexion. Sans eux, vous ne pourriez pas rester connecté.
        </p>
        <div className="overflow-x-auto">
          <table className="table bg-base-100 w-full">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Rôle</th>
                <th>Durée</th>
              </tr>
            </thead>
            <tbody>
              {cookies.map((cookie) => (
                <tr key={cookie.name}>
                  <td className="font-mono">{cookie.name}</td>
                  <td>{cookie.purpose}</td>
                  <td>{cookie.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Ces cookies sont posés par {legalInfo.domain} (cookies internes). Ils
          sont marqués « HttpOnly » : le JavaScript de la page ne peut pas les
          lire, ce qui limite le risque de vol par un script malveillant.
        </p>
      </Section>

      <Section title="3. Ce que nous n'utilisons pas">
        <List
          items={[
            "aucun cookie publicitaire ;",
            "aucun outil de mesure d'audience ni de suivi ;",
            "aucun cookie de réseau social ou de service tiers.",
          ]}
        />
        <p>
          Les cookies strictement nécessaires ne demandent pas de consentement.
          C'est pourquoi aucune bannière de cookies n'est affichée. Si nous
          ajoutions un jour d'autres cookies, nous mettrions cette page à jour
          et demanderions votre accord au préalable.
        </p>
      </Section>

      <Section title="4. Gérer ou supprimer les cookies">
        <p>
          Vous pouvez supprimer les cookies depuis les paramètres de votre
          navigateur. Vous serez alors déconnecté. Si vous les bloquez
          entièrement, vous ne pourrez plus vous connecter au site. Le bouton de
          déconnexion supprime aussi ces deux cookies.
        </p>
      </Section>

      <Section title="5. Contact">
        <p>
          Pour toute question sur cette politique : {legalInfo.contactEmail}.
        </p>
      </Section>
    </LegalPage>
  );
}
