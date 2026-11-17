import { useState } from "react";
import type { accountT } from "../../utils/type/accountType";
import ShowingMember from "./ShowingMember";
import { modifyTeamName } from "../../api/team";

export default function ShowingTeam({
  account,
  loadData,
}: {
  account: accountT;
  loadData: () => void;
}) {
  const [showInput, setShowInput] = useState<boolean>(false);
  const [name, setName] = useState<string>("");

  async function handleModifyName(team_id: number | null) {
    if (team_id === null) return;
    await modifyTeamName(team_id, name);
    loadData();
  }

  return (
    <div>
      {account.team ? (
        <div className="bordered bg-base-100 collapse collapse-arrow my-4">
          <input type="checkbox" name="profile-radio" />
          <div className="collapse-title flex items-center gap-6 justify-center">
            <h2>Équipe {account.team?.name}</h2>
          </div>
          <div className="collapse-content ">
            <div className="flex">
              <button className="btn" onClick={() => setShowInput(!showInput)}>
                Modifier le nom de l'équipe
              </button>
              {showInput ? (
                <div className="join w-full pl-4">
                  <input
                    type="text"
                    className="input join-item"
                    placeholder="nom"
                    required
                    onChange={(e) => setName(e.target.value)}
                  />
                  <button
                    className="btn join-item"
                    onClick={() => handleModifyName(account.team?.id ?? null)}
                  >
                    Modifier
                  </button>
                </div>
              ) : null}
            </div>
            <p className="p-4">
              Nombre de membres : {account.team.members.length}
            </p>
            {account.team.members.map((member) => {
              return <ShowingMember member={member} loadData={loadData} />;
            })}
          </div>
          {account.team.is_qualified ? (
            <p className="text-warning p-4">Cette équipe est déjà qualifiée.</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
