import createFakePoolList from "../../../utils/testFunction/createFakePoolList";
import type { poolT } from "../../../utils/type/poolType";

export default function QuestionsDatabase() {
  const pools: poolT[] = createFakePoolList();

  return (
    <div className="border rounded-2xl collapse collapse-arrow mt-4">
      <input type="checkbox" name="profile-radio" />
      <div className="collapse-title flex items-center gap-6 justify-center">
        <h2 className="text-center">Base de données des questions</h2>
      </div>
      <div className="collapse-content ">
        {pools.map((pool) => {
          return (
            <div className="border rounded-2xl collapse collapse-arrow mt-4">
              <input type="checkbox" name="profile-radio" />
              <div className="collapse-title flex items-center gap-6 justify-center">
                <h3 className="text-center">Pool de question numéro {pool.id}</h3>
              </div>
              <div className="collapse-content ">

              </div>
            </div>
          );
        })}

      </div>
    </div>
  );
}