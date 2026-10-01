import { FaArrowLeft, FaCheck } from "react-icons/fa";
import { FaXmark } from "react-icons/fa6";
import { NavLink } from "react-router-dom";
import { useState, useEffect } from "react";
import type { accountT } from "../../utils/type/accountType";
import { getAccountList, superuser } from "../../api/account";

function AccountRow({ account }: { account: accountT }) {
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [msgBtnConfirm, setMsgBtnConfirm] = useState(
    account.is_superuser ? "Ne plus être admin" : "Donner les droits admin"
  );
  console.log(account)
  async function handleConfirm(user_id:number) {
    if (!isConfirmed) {
      setIsConfirmed(true);
      setMsgBtnConfirm("Confirmer ?");
    } else {
      // TODO: appel API pour toggle superuser
	  const data_user = await superuser(user_id)
      console.log("superuser");
      setMsgBtnConfirm(
        data_user.is_superuser ? "Ne plus être admin" : "Donner les droits admin"
      );
      setIsConfirmed(false);
    }
  }

  return (
    <tr className="p-4 border-t-2 border-base-200">
      <td className="text-center p-2">{account.username}</td>
      <td className="text-center p-2">
        {account.is_superuser || !account.team?.name ? (
          <p className="text-error">Pas d'équipe</p>
        ) : (
          account.team.name
        )}
      </td>
      <td className="text-center p-2">
        {account.is_leader ? (
          <FaCheck className="inline bg-success rounded-2xl p-1 h-6 w-6" />
        ) : (
          <FaXmark className="inline bg-error p-1 rounded-2xl h-6 w-6" />
        )}
      </td>
      <td className="text-center p-2">
        <button className="btn" onClick={() => handleConfirm(account.id)}>
          {msgBtnConfirm}
        </button>
      </td>
    </tr>
  );
}

export default function AccountMgmt() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [accounts, setAccounts] = useState<accountT[] | null>(null);

  useEffect(() => {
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
            <AccountRow key={account.id} account={account} />
          ))}
        </tbody>
      </table>
    </div>
  );
}