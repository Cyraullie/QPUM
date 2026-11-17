import { LegalPage, Section, List } from "../components/Legal/LegalPage";
import { legalInfo } from "../utils/legalInfo";

export default function PrivacyPolicy() {
  return (
    <LegalPage title="Politique de confidentialité">
      <Section title="1. Responsable du traitement">
        <p>
          Le responsable du traitement de vos données est {legalInfo.organizer},{" "}
          {legalInfo.address}. Contact : {legalInfo.contactEmail}.
        </p>
        <p>
          Cette politique respecte la loi fédérale suisse sur la protection des
          données (LPD). Lorsque le RGPD s'applique à vous, nous en respectons
          également les principes.
        </p>
      </Section>

      <Section title="2. Données que nous collectons">
        <p>Lors de l'inscription et de l'utilisation du site :</p>
        <List
          items={[
            "Compte : pseudonyme, adresse email, mot de passe (stocké sous forme chiffrée, nous ne pouvons pas le lire), date de dernière connexion, statut de vérification de l'email.",
            "Vérification de l'email : code de vérification (stocké sous forme chiffrée), nombre de tentatives et dates d'envoi.",
            "Équipe : nom de l'équipe, appartenance, rôle de chef, demandes d'adhésion en attente.",
            "Participation aux sessions : inscriptions, score, vies restantes, état « prêt », réclamations envoyées. Vos réponses sont traitées en direct pour calculer le score.",
            "Données techniques : adresse IP, type de navigateur et dates de requêtes, enregistrées dans les journaux du serveur.",
          ]}
        />
        <p>
          Nous ne collectons pas de données sensibles et n'utilisons pas de
          publicité ciblée ni de suivi à des fins statistiques.
        </p>
      </Section>

      <Section title="3. Pourquoi nous utilisons ces données">
        <List
          items={[
            "Créer et sécuriser votre compte, et vous authentifier.",
            "Vérifier votre adresse email et vous envoyer les emails nécessaires au fonctionnement du service.",
            "Gérer les équipes, les inscriptions et le déroulement des sessions.",
            "Calculer et afficher les scores, le classement et les équipes qualifiées.",
            "Traiter les réclamations et faire respecter les règles du jeu.",
            "Assurer la sécurité et le bon fonctionnement du site, et prévenir les abus.",
          ]}
        />
        <p>
          Base légale : l'exécution du service que vous demandez en créant un
          compte, notre intérêt légitime à sécuriser la plateforme, et votre
          consentement lorsque la loi l'exige.
        </p>
      </Section>

      <Section title="4. Qui voit vos données">
        <List
          items={[
            "Autres joueurs : votre pseudonyme, le nom de votre équipe et son score sont visibles dans les classements et dans votre équipe. Votre adresse email n'est pas visible des autres joueurs.",
            "Organisation : les administrateurs et la régie voient la liste des comptes (pseudonyme, email, équipe) pour gérer l'événement.",
            `Hébergement : ${legalInfo.hostingProvider}.`,
            `Envoi d'emails : ${legalInfo.emailProvider}.`,
          ]}
        />
        <p>
          Nous ne vendons pas vos données. Nous ne les transmettons à des tiers
          que pour faire fonctionner le service, ou si la loi nous y oblige.
        </p>
      </Section>

      <Section title="5. Où sont stockées les données">
        <p>
          Les données sont hébergées chez {legalInfo.hostingProvider}. Si un
          prestataire se situe hors de Suisse ou de l'Espace économique
          européen, nous nous assurons qu'un niveau de protection adéquat est
          garanti, par exemple par des clauses contractuelles types.
        </p>
      </Section>

      <Section title="6. Durée de conservation">
        <List
          items={[
            "Compte et données d'équipe : tant que votre compte existe. Vous pouvez le supprimer vous-même depuis votre profil.",
            `Données de participation (scores, classements) : ${legalInfo.retentionAfterEvent} après la fin de l'événement.`,
            `Journaux techniques : ${legalInfo.retentionLogs}.`,
            "Code de vérification email : jusqu'à sa validation ou son expiration.",
          ]}
        />
      </Section>

      <Section title="7. Sécurité">
        <p>
          Les mots de passe sont chiffrés, les échanges passent par une
          connexion sécurisée (HTTPS) et les cookies d'authentification sont
          inaccessibles au JavaScript de la page. Aucun système n'est
          infaillible : en cas de violation de la sécurité des données
          présentant un risque pour vous, nous vous informerons ainsi que les
          autorités compétentes, comme la loi l'exige.
        </p>
      </Section>

      <Section title="8. Vos droits">
        <p>Vous pouvez à tout moment :</p>
        <List
          items={[
            "accéder aux données que nous détenons sur vous ;",
            "corriger votre pseudonyme et votre email depuis votre profil ;",
            "supprimer votre compte, ce qui efface vos données personnelles ;",
            "demander la remise de vos données dans un format courant ;",
            "vous opposer à un traitement ou demander sa limitation.",
          ]}
        />
        <p>
          Pour exercer ces droits, écrivez à {legalInfo.contactEmail}. Nous
          pouvons vous demander de justifier votre identité. Vous pouvez aussi
          déposer une plainte auprès du Préposé fédéral à la protection des
          données et à la transparence (PFPDT) ou de l'autorité de votre pays de
          résidence.
        </p>
      </Section>

      <Section title="9. Mineurs">
        <p>
          Le service est destiné aux personnes d'au moins {legalInfo.minimumAge}{" "}
          ans. Si vous pensez qu'un compte a été créé par une personne plus
          jeune sans autorisation, contactez-nous pour que nous le supprimions.
        </p>
      </Section>

      <Section title="10. Cookies">
        <p>L'usage des cookies est détaillé dans la politique des cookies.</p>
      </Section>

      <Section title="11. Modifications">
        <p>
          Nous pouvons mettre à jour cette politique. La date de mise à jour
          figure en haut de la page, et nous vous informerons sur le site en cas
          de changement important.
        </p>
      </Section>
    </LegalPage>
  );
}
