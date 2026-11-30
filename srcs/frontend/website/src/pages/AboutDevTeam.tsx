import { GrGithub } from "react-icons/gr";

export default function AboutDevTeam() {
  return (
    <div className="page-content">
      <h1 className="mb-10">L'équipe derrière le site</h1>
      <div className="cards-container flex gap-8 flex-wrap justify-center">
        <div className="card">
          <img
            src="https://avatars.githubusercontent.com/u/164206454?v=4"
            className="rounded-2xl max-h-20 max-w-20"
          />
          <p className="card-title">Dana</p>
          <p>Frontend, Responsable</p>
          <a
            className="hover:scale-125 hover:text-[#0FBF3E] transition-all duration-150"
            href="https://github.com/neoo-n"
            target="_blank"
          >
            <GrGithub />
          </a>
        </div>
        <div className="card">
          <img
            src="https://avatars.githubusercontent.com/u/19193335?v=4"
            className="rounded-2xl max-h-20 max-w-20"
          />
          <p className="card-title">Alex (aka l'autre Alex)</p>
          <p>Backend, Responsable</p>
          <a
            className="hover:scale-125 hover:text-[#0FBF3E] transition-all duration-150"
            href="https://github.com/Sobell13"
            target="_blank"
          >
            <GrGithub />
          </a>
        </div>
        <div className="card">
          <img
            src="https://avatars.githubusercontent.com/u/155960722?v=4"
            className="rounded-2xl max-h-20 max-w-20"
          />
          <p className="card-title">Loïc</p>
          <p>Backend</p>
          <a
            className="hover:scale-125 hover:text-[#0FBF3E] transition-all duration-150"
            href="https://github.com/LPittet1"
            target="_blank"
          >
            <GrGithub />
          </a>
        </div>
        <div className="card">
          <img
            src="https://avatars.githubusercontent.com/u/70378644?v=4"
            className="rounded-2xl max-h-20 max-w-20"
          />
          <p className="card-title">Cyril</p>
          <p>Backend</p>
          <a
            className="hover:scale-125 hover:text-[#0FBF3E] transition-all duration-150"
            href="https://github.com/Cyraullie"
            target="_blank"
          >
            <GrGithub />
          </a>
        </div>
        <div className="card">
          <img
            src="https://avatars.githubusercontent.com/u/174930278?v=4"
            className="rounded-2xl max-h-20 max-w-20"
          />
          <p className="card-title">Kilian</p>
          <p>Backend</p>
          <a
            className="hover:scale-125 hover:text-[#0FBF3E] transition-all duration-150"
            href="https://github.com/Kenviro"
            target="_blank"
          >
            <GrGithub />
          </a>
        </div>
        <div className="card mb-4">
          <img
            src="https://avatars.githubusercontent.com/u/143078173?v=4"
            className="rounded-2xl max-h-20 max-w-20"
          />
          <p className="card-title">Alex (aka Alex l'original)</p>
          <p>Frontend</p>
          <a
            className="hover:scale-125 hover:text-[#0FBF3E] transition-all duration-150"
            href="https://github.com/Crealex"
            target="_blank"
          >
            <GrGithub />
          </a>
        </div>
      </div>
    </div>
  );
}
