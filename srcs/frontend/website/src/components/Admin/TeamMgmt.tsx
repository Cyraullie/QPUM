import { useEffect, useState } from "react";
import { FaArrowLeft } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import type { accountT } from "../../utils/type/accountType";
import ShowingTeam from "./ShowingTeam";
import { leaderList } from "../../api/team";

export default function TeamMgmt() {
  const [accountList, setAccountList] = useState<accountT[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function countQualified(accounts: accountT[]): number {
    return accounts.filter((account) => account.team?.is_qualified).length;
  }

  async function loadTeams() {
    try {
      setError("");
      const data = await leaderList();
      setAccountList(data);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTeams();
  }, []);

  if (loading) {
    return (
      <div className="page-content">
        <p>Chargement...</p>
      </div>
    );
  }

  if (error || !accountList) {
    return (
      <div className="page-content">
        <p>Impossible de charger la liste des teams</p>
      </div>
    );
  }

  const nbQualifiedTeam = countQualified(accountList);

  return (
    <div className="page-content">
      <div className="flex items-center">
        <NavLink to={"/admin"} className="btn absolute">
          <FaArrowLeft />
        </NavLink>
        <h1 className="w-full justify-center text-center">
          Gestion des équipes
        </h1>
      </div>
      <p className="text-warning p-4">
        Nombre d'équipes qualifiées : {nbQualifiedTeam}
      </p>
      {accountList.map((account) => (
        <ShowingTeam key={account.id} account={account} loadData={loadTeams} />
      ))}
    </div>
  );
}
