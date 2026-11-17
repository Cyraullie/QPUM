import { FaArrowLeft } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import ShowingAccount from "./ShowingAccount";
import { useState, useEffect } from "react";
import type { accountT } from "../../utils/type/accountType";
import { getAccountList } from "../../api/account";

export default function AccountMgmt() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [accounts, setAccounts] = useState<accountT[] | null>(null);

  async function loadAccounts() {
    try {
      setError("");
      const data = await getAccountList();
      setAccounts(data);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAccounts();
  }, []);

  if (loading) {
    return (
      <div className="page-content">
        <p>Chargement...</p>
      </div>
    );
  }

  if (error || !accounts) {
    return (
      <div className="page-content">
        <p>Impossible de charger la liste des comptes</p>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="flex items-center">
        <NavLink to={"/admin"} className="btn absolute">
          <FaArrowLeft />
        </NavLink>
        <h1 className="w-full justify-center text-center">Gérer les comptes</h1>
      </div>
      <table className="w-full">
        <thead>
          <tr>
            <th className="text-center p-4">Pseudonyme</th>
            <th className="text-center p-4">Nom d'équipe</th>
            <th className="text-center p-4">Chef d'équipe</th>
            <th className="text-center p-4">Admin</th>
          </tr>
        </thead>
        <tbody className="bg-base-100">
          {accounts.map((account) => (
            <ShowingAccount
              key={account.id}
              account={account}
              loadData={loadAccounts}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
