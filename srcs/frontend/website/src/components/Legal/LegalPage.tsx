import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { legalInfo } from "../../utils/legalInfo";

export function LegalPage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="page-content">
      <div className="max-w-3xl mx-auto text-left px-4 pb-16">
        <h1 className="mb-2">{title}</h1>
        <p className="text-sm opacity-70 mb-8">
          Dernière mise à jour : {legalInfo.lastUpdated}
        </p>
        {children}
        <nav
          aria-label="Documents légaux"
          className="flex flex-wrap gap-4 mt-12 pt-6 border-t-2 border-base-200 text-sm"
        >
          <NavLink to="/terms" className="link">
            Conditions d'utilisation
          </NavLink>
          <NavLink to="/privacy" className="link">
            Politique de confidentialité
          </NavLink>
          <NavLink to="/cookies" className="link">
            Politique des cookies
          </NavLink>
        </nav>
      </div>
    </div>
  );
}

export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mb-8">
      <h2 className="text-xl font-bold mb-3">{title}</h2>
      <div className="leading-relaxed space-y-3">{children}</div>
    </section>
  );
}

export function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc pl-6 space-y-1">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}
