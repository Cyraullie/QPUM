import type { ReactNode } from "react";

const phases = [
  { id: "qualification", label: "Qualification" },
  { id: "quarts", label: "Quarts de finale" },
  { id: "demi", label: "Demi-finale" },
  { id: "finale", label: "Finale" },
];

const sessions = [
  {
    time: "11h",
    target: "Demi-finale",
    text: "Pour la session de 11h : tout se joue sur une partie de 30 questions. L’équipe ayant le meilleur score se qualifiera directement en demi-finale.",
  },
  {
    time: "13h30",
    target: "Quarts de finale",
    text: "Pour les sessions de 13h30 : tout se joue sur 2 parties de 20 questions. Pour chaque session, les 2 équipes ayant le meilleur classement moyen sur les 2 parties seront qualifiées pour les quarts de finale.",
  },
  {
    time: "15h",
    target: "Quarts de finale",
    text: "Pour les sessions de 15h : tout se joue sur 2 parties de 20 questions. A chaque partie, l’équipe ayant le meilleur score à la fin sera qualifiée pour les quarts de finale.",
  },
  {
    time: "16h30",
    target: "Quarts de finale",
    text: "Pour la session de 16h30 : tout se joue sur une partie de 30 questions. L’équipe ayant le meilleur score se qualifiera en quart de finale.",
  },
];

const duels = [
  {
    number: 1,
    title: "4 à la suite",
    paragraphs: [
      "Chaque équipe choisit un participant pour l’épreuve. Plusieurs thèmes sont proposés et chaque participant en choisit un et doit répondre correctement à quatre questions consécutives. En cas d’égalité, deux autres thèmes seront choisis et le but sera alors de faire le maximum de réponses correctes consécutives.",
    ],
  },
  {
    number: 2,
    title: "La Mosaïque",
    paragraphs: [
      "Chaque équipe choisit deux participants qui se retrouvent face à une grille de taille 3 par 4 avec des thèmes ou des images. Derrière chaque case de la grille se cache une question à laquelle il faudra répondre. Les questions valent 1, 2 ou 3 pts (quatre de chaque valeur). En cas d’égalité, un tie breaker sera organisé.",
    ],
  },
  {
    number: 3,
    title: "Face à Face",
    paragraphs: [
      "Les derniers participants de chaque équipe s’affrontent dans le duel suivant : Chaque participant débute avec un chrono d’une minute qui défile tant qu’une bonne réponse n’est pas donnée. Une fois bon, c’est au tour de l’autre participant de répondre à une question avec son chrono qui défile. Le premier dont le chrono tombe à zéro perd. Il est possible de passer une question.",
    ],
  },
];

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <h3 className="text-2xl font-bold mb-4 pb-2 border-b-2 border-base-200">
        {title}
      </h3>
      <div className="space-y-4 leading-relaxed">{children}</div>
    </section>
  );
}

function Facts({ items }: { items: { value: string; label: string }[] }) {
  return (
    <div className="stats stats-vertical sm:stats-horizontal bordered bg-base-100 w-full">
      {items.map((item) => (
        <div className="stat place-items-center" key={item.label}>
          <div className="stat-value text-2xl text-primary">{item.value}</div>
          <div className="stat-desc whitespace-normal text-center">
            {item.label}
          </div>
        </div>
      ))}
    </div>
  );
}

function BuzzerRules({
  questions,
  tieBreak,
  children,
}: {
  questions: number;
  tieBreak: string;
  children: ReactNode;
}) {
  return (
    <>
      {children}
      <Facts
        items={[
          { value: String(questions), label: "questions" },
          { value: "5 s", label: "pour répondre après le buzz" },
          { value: "2", label: "tentatives maximum par question" },
          { value: "5 pts", label: "pour remporter la manche" },
        ]}
      />
      <p>
        15 questions seront posées tour à tour, chaque équipe dispose d’un
        buzzer pour y répondre. L’équipe qui buzz le plus rapidement a le droit
        de répondre. Quand vous buzzez, vous avez une limite de 5 secondes pour
        proposer une réponse, dans le cas échéant vous perdez la main. Une fois
        votre proposition faite, vous ne pourrez plus changer.
      </p>
      <p>{tieBreak}</p>
    </>
  );
}

export default function RulesContent() {
  return (
    <div className="max-w-4xl mx-auto text-left space-y-14 px-4 pb-16">
      <header className="text-center space-y-6">
        <ul className="steps steps-vertical sm:steps-horizontal w-full">
          {phases.map((phase) => (
            <li key={phase.id} className="step step-primary">
              <a href={`#${phase.id}`} className="link link-hover">
                {phase.label}
              </a>
            </li>
          ))}
        </ul>
      </header>

      <Section id="general" title="Considérations générales">
        <p>
          Question pours un MAjorant (ci-après QPUM) est un quiz de culture
          général inspiré de Question pours un champion. Il se déroule par
          équipes de quatre et en plusieurs étapes pour désigner une équipe
          vainqueur.
        </p>
        <p>
          Il est possible de s’inscrire directement par équipes de quatre ou
          sinon, de s’inscrire à moins puis de voir son équipe être complétée
          avec d’autres joueurs et joueuses.
        </p>
        <div role="alert" className="alert alert-warning alert-soft">
          <span>
            <strong>Aucune triche ne sera tolérée.</strong> Si un membre de
            votre équipe triche, nos staffs arbitres le détecteront et toute
            votre équipe sera disqualifiée. Nous comptons sur votre bonne foi
            durant cet événement.
          </span>
        </div>
      </Section>

      <Section id="qualification" title="Phase de qualification">
        <p>
          La première manche est ouverte à tout le monde sur inscription et dans
          la limite des places disponibles. Elle se déroule sur le site
          https://qpum.ch.
        </p>
        <div role="alert" className="alert alert-info">
          <span>
            Attention, le site est entièrement en français. Il est donc
            fortement conseillé d’avoir une personne francophone dans son
            équipe.
          </span>
        </div>
        <p>
          Selon la session à laquelle vous participerez, les modalités de
          qualification seront différentes.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {sessions.map((session) => (
            <article
              key={session.time}
              className="bordered bg-base-100 p-5 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-2xl font-black">{session.time}</span>
                <span className="badge badge-primary badge-soft">
                  → {session.target}
                </span>
              </div>
              <p>{session.text}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section id="quarts" title="Quart de finale">
        <p>Les 9 équipes qualifiées seront divisées en trois poules.</p>
        <p>
          Les trois équipes d’une poule s’affronteront sur l’épreuve suivante :
        </p>
        <BuzzerRules
          questions={15}
          tieBreak="En cas d’égalité, un tie break est organisé pour départager les équipes en question."
        >
          <p className="hidden" aria-hidden />
        </BuzzerRules>
        <p>
          Si votre réponse est juste, vous gagnez 1 point. Si votre réponse est
          fausse, vous perdez la main. Quand la main est remise en jeu, la
          nouvelle équipe qui buzz le plus rapidement la regagne. Une équipe ne
          peut faire que 2 tentatives de réponses par question, c'est-à-dire que
          si elle se trompe 2 fois, elle ne pourra plus répondre à la question.
        </p>
        <p>
          La première équipe arrivée à 5 points ou l’équipe avec le plus haut
          score après 15 questions se qualifie pour la finale.
        </p>
      </Section>

      <Section id="demi" title="Demi-finale">
        <p>Les 4 équipes qualifiées sont divisées en 2 matchs 1v1.</p>
        <p>Les 2 équipes d'un match s’affronteront sur l’épreuve suivante :</p>
        <Facts
          items={[
            { value: "10", label: "questions" },
            { value: "5 s", label: "pour répondre après le buzz" },
            { value: "2", label: "tentatives maximum par question" },
            { value: "5 pts", label: "pour remporter le match" },
          ]}
        />
        <p>
          10 questions seront posées tour à tour, chaque équipe dispose d’un
          buzzer pour y répondre. L’équipe qui buzz le plus rapidement a le
          droit de répondre. Quand vous buzzez, vous avez une limite de 5
          secondes pour proposer une réponse, dans le cas échéant vous perdez la
          main. Une fois votre proposition faite, vous ne pourrez plus changer.
        </p>
        <p>
          Si votre réponse est juste, vous gagnez 1 point. Si votre réponse est
          fausse, vous perdez la main. Quand la main est remise en jeu, la
          nouvelle équipe qui buzz le plus rapidement la regagne. Une équipe ne
          peut faire que 2 tentatives de réponses par question, c'est-à-dire que
          si elle se trompe 2 fois, elle ne pourra plus répondre à la question.
        </p>
        <p>
          La première équipe arrivée à 5 points ou l’équipe avec le plus haut
          score après 10 questions se qualifie pour la finale.
        </p>
        <p>
          En cas d’égalité, un tie break est organisé pour départager les
          équipes en question.
        </p>
      </Section>

      <Section id="finale" title="Finale">
        <p>
          La finale se dispute entre deux équipes de la manière suivante : trois
          duels entre les deux équipes sont organisés, l’équipe qui en remporte
          deux remporte la compétition. Les duels sont les suivants :
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          {duels.map((duel) => (
            <article
              key={duel.number}
              className="bordered bg-base-100 p-5 flex flex-col gap-3"
            >
              <div className="flex items-center gap-3">
                <span className="badge badge-primary badge-lg font-black">
                  {duel.number}
                </span>
                <h4 className="text-lg font-bold">{duel.title}</h4>
              </div>
              {duel.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </article>
          ))}
        </div>
        <p>Les membres de chaque équipe participent à exactement un duel.</p>
        <div role="alert" className="alert alert-success alert-soft">
          <span className="font-bold">
            L’équipe qui remporte au moins deux manches sur les trois remporte
            QPUM.
          </span>
        </div>
      </Section>
    </div>
  );
}
