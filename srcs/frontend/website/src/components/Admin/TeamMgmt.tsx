import { FaArrowLeft } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import type { accountT } from "../../utils/type/accountType";
import createFakeAccountList from "../../utils/testFunction/createFakeAccountList";
import ShowingTeam from "./ShowingTeam";

export default function TeamMgmt() {
  const fakeAccountList: accountT[] = createFakeAccountList();
  const nbQualifiedTeam: number = 6;

  return (
    <div className="page-content">
      <div className="flex items-center">
        <NavLink to={"/admin"} className="btn absolute">
          <FaArrowLeft />
        </NavLink>
        <h1 className="w-full justify-center text-center">Gestion des équipes</h1>
      </div>
      <p className="text-warning p-4">Nombre d'équipes qualifiées : {nbQualifiedTeam}</p>
      {fakeAccountList.map((account) => {
        return (
          <ShowingTeam account={account} />
        );
      })}
    </div >
  );
}