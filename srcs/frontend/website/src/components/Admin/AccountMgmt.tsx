import { FaArrowLeft } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import createFakeAccountList from "../../utils/testFunction/createFakeAccountList";
import ShowingAccount from "./ShowingAccount";

export default function AccountMgmt() {
  const fakeAccountList = createFakeAccountList();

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
          {fakeAccountList.map((account) => {
            return (
              <ShowingAccount account={account} />
            );
          })
          }
        </tbody>
      </table>
    </div>
  );
}
