import { LegalPage, Section, List } from "../components/Legal/LegalPage";
import { legalInfo } from "../utils/legalInfo";

export default function TermsOfUse() {
  return (
    <LegalPage title="Conditions d'utilisation">
      <Section title="1. Objet">
        <p>
          {legalInfo.siteName} est une plateforme de quiz en ligne organisée par{" "}
          {legalInfo.organizer}. Elle permet de créer un compte, de former une
          équipe et de participer à des sessions de questions en direct. En
          créant un compte ou en utilisant le site, vous acceptez les présentes
          conditions.
        </p>
      </Section>

      <Section title="2. Compte">
        <List
          items={[
            `Vous devez avoir au moins ${legalInfo.minimumAge} ans pour créer un compte.`,
            "Les informations fournies (pseudonyme, adresse email) doivent être exactes. L'adresse email doit être vérifiée pour accéder aux fonctionnalités du quiz.",
            "Vous êtes responsable de la confidentialité de votre mot de passe et de l'activité de votre compte.",
            "Un compte est personnel : il ne peut pas être partagé ni revendu.",
            "Vous pouvez modifier vos informations ou supprimer votre compte à tout moment depuis votre profil.",
          ]}
        />
      </Section>

      <Section title="3. Équipes">
        <List
          items={[
            "Un utilisateur ne peut appartenir qu'à une seule équipe à la fois.",
            "Une équipe compte au maximum 4 membres. Son chef gère les demandes d'adhésion, peut exclure des membres et inscrit l'équipe aux sessions.",
            "Les noms d'équipe et de pseudonyme ne doivent pas être offensants, discriminatoires ni usurper l'identité d'un tiers. L'organisateur peut les modifier ou invalider une équipe.",
            "Une équipe ne peut pas s'inscrire à deux sessions dont les horaires se chevauchent.",
          ]}
        />
      </Section>

      <Section title="4. Déroulement des sessions et fair-play">
        <p>Pendant une session, il est interdit de :</p>
        <List
          items={[
            "utiliser des scripts, robots ou outils automatisés pour envoyer des réponses ;",
            "perturber le service, ou tenter d'accéder à des fonctions réservées à l'organisation ;",
            "exploiter une faille au lieu de la signaler à l'organisateur ;",
            "communiquer les réponses à d'autres équipes pendant une question.",
          ]}
        />
        <p>
          Quitter la page ou la fenêtre du quiz pendant une question peut
          bloquer votre saisie pour cette question. Les réponses sont comparées
          automatiquement à la réponse attendue, avec une certaine tolérance aux
          fautes de frappe.
        </p>
      </Section>

      <Section title="5. Réclamations, scores et qualification">
        <p>
          Si vous estimez qu'une question est fausse ou que votre réponse aurait
          dû être acceptée, vous pouvez envoyer une réclamation pendant la
          session. L'organisation l'examine et peut accorder ou refuser des
          points. Ses décisions sur les scores, le classement et la
          qualification des équipes sont définitives.
        </p>
      </Section>

      <Section title="6. Sanctions">
        <p>
          En cas de non-respect de ces conditions, l'organisateur peut avertir,
          exclure une équipe d'une session, suspendre ou supprimer un compte,
          sans préavis si la gravité le justifie.
        </p>
      </Section>

      <Section title="7. Disponibilité du service">
        <p>
          Le service est fourni « en l'état ». Nous faisons le nécessaire pour
          qu'il soit disponible pendant les sessions, mais nous ne garantissons
          pas l'absence d'interruption, notamment en cas de problème de réseau
          ou de maintenance. Une session peut être reportée, interrompue ou
          modifiée.
        </p>
      </Section>

      <Section title="8. Propriété intellectuelle">
        <p>
          Le site, son code, ses textes et ses questions sont protégés. Vous ne
          pouvez pas copier, diffuser ni réutiliser les questions et réponses
          sans l'autorisation de l'organisateur. Vous conservez vos droits sur
          les contenus que vous saisissez (pseudonyme, nom d'équipe) et nous
          autorisez à les afficher dans le cadre du service, par exemple dans
          les classements.
        </p>
      </Section>

      <Section title="9. Responsabilité">
        <p>
          Dans les limites permises par la loi, l'organisateur n'est pas
          responsable des dommages indirects liés à l'utilisation du site, ni
          des conséquences d'une indisponibilité temporaire. Votre
          responsabilité reste engagée en cas d'usage contraire à ces
          conditions.
        </p>
      </Section>

      <Section title="10. Données personnelles et cookies">
        <p>
          Le traitement de vos données est décrit dans la politique de
          confidentialité et la politique des cookies.
        </p>
      </Section>

      <Section title="11. Modification des conditions">
        <p>
          Nous pouvons modifier ces conditions, par exemple pour une nouvelle
          fonctionnalité. La date de mise à jour figure en haut de la page. En
          cas de changement important, nous vous en informerons sur le site.
        </p>
      </Section>

      <Section title="12. Droit applicable et contact">
        <p>
          Ces conditions sont soumises au droit suisse. Le for est à{" "}
          {legalInfo.jurisdiction}, sous réserve des règles impératives de
          protection des consommateurs. Pour toute question :{" "}
          {legalInfo.contactEmail}.
        </p>
      </Section>
    </LegalPage>
  );
}
