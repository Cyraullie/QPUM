import { useState } from "react";

export default function AddPool() {
  const [nbPool, setNbPool] = useState<number>(0);

  return (
    <div className="border rounded-2xl collapse collapse-arrow mt-4">
      <input type="checkbox" name="profile-radio" />
      <div className="collapse-title flex items-center gap-6 justify-center">
        <h2 className="text-center">Créer une pool de questions</h2>
      </div>
      <div className="collapse-content flex gap-5 justify-center">
        <p className="flex items-center">Il y a déjà {nbPool} pools de questions.</p>
        <button className="btn" onClick={() => setNbPool(nbPool + 1)}>Créer</button>
      </div>
    </div>
  );
}