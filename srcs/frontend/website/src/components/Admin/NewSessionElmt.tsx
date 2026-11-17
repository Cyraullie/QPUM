import type { poolT } from "../../utils/type/poolType";
import { useEffect, useState } from "react";
import { FaXmark } from "react-icons/fa6";
import { getQuestionList } from "../../api/question";
import { createSession } from "../../api/session";

export default function NewSessionElmt({ loadData }: { loadData: () => void }) {
  const [pools, setPools] = useState<poolT[] | null>(null);
  const [whichPool, setWhichPool] = useState<number>(-1);
  const [valLimiter, setValLimiter] = useState<number>(1);
  const [selectedPools, setSelectedPools] = useState<poolT[]>([]);
  const [addingMsg, setAddingMsg] = useState<string>("");
  const [start, setStart] = useState<string>("");

  function handleChangeLimiter(e: number) {
    setValLimiter(e);
  }

  function handleAdding() {
    if (whichPool === -1) {
      setAddingMsg("Sélectionne une pool valide.");
      return;
    }
    if (selectedPools.length < valLimiter) {
      const found = selectedPools.find((pool) => pool.id === whichPool);
      if (found !== undefined) {
        setAddingMsg("Cette pool est déjà ajoutée.");
      } else {
        const poolToAdd = pools?.find((pool) => pool.id === whichPool);
        if (poolToAdd) {
          setSelectedPools([...selectedPools, poolToAdd]);
          setAddingMsg("");
        }
      }
    } else {
      setAddingMsg("Il n'y a plus de places disponibles.");
    }
  }

  useEffect(() => {
    async function loadPools() {
      const data = await getQuestionList();
      setPools(data);
    }
    loadPools();
  }, []);

  useEffect(() => {
    function settingPools() {
      if (valLimiter < selectedPools.length) {
        const temp = selectedPools.slice(0, valLimiter);
        setSelectedPools(temp);
      }
    }
    settingPools();
  }, [valLimiter]);

  function addOneHour(time: string): string {
    const [hours, minutes] = time.split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    date.setHours(date.getHours() + 1);

    const newHours = String(date.getHours()).padStart(2, "0");
    const newMinutes = String(date.getMinutes()).padStart(2, "0");
    return `${newHours}:${newMinutes}`;
  }

  async function handleCreateSession() {
    if (!start) return;

    const choice: string[] = start.split("/");
    const startTime: string = choice[0].trim();
    const roomName: string = choice[1].trim();
    const endTime: string = addOneHour(startTime);
    const poolIds: number[] = selectedPools.map((pool) => pool.id);

    await createSession(startTime, endTime, poolIds, roomName);
    loadData();
  }

  return (
    <div className="bordered bg-base-100 mt-2 p-10">
      <div className="flex gap-10">
        <div className="w-full">
          <p className="pb-2">Choisis l'horaire et la salle :</p>
          <select
            defaultValue="Choisis l'horaire et la salle"
            className="select w-full"
            onChange={(e) => setStart(e.target.value)}
          >
            <option disabled>Choisis l'horaire et la salle</option>
            <option value={"11:00 / CE 1 6"}>11:00 - 12:00 / CE 1 6</option>
            <option value={"13:30 / CE 1 1"}>13:30 - 14:30 / CE 1 1</option>
            <option value={"13:30 / CE 1 4"}>13:30 - 14:30 / CE 1 4</option>
            <option value={"15:00 / CE 1 1"}>15:00 - 16:00 / CE 1 1</option>
            <option value={"15:00 / CE 1 4"}>15:00 - 16:00 / CE 1 4</option>
            <option value={"16:30 / CE 1 6"}>16:30 - 17:30 / CE 1 6</option>
            <option value={"11:00 / Test 1 pool"}>
              11:00 - 12:00 / Test 1 pool
            </option>
            <option value={"13:30 / Test 2 pool moyenne"}>
              13:30 - 14:30 / Test 2 pool moyenne
            </option>
            <option value={"15:00 / Test 2 pool max points"}>
              15:00 - 16:00 / Test 2 pool max points
            </option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 pt-12">
        <div>
          <p>La liste des pools sélectionnées</p>
          {selectedPools.length === 0 ? (
            <p>Vous n'en avez pas encore sélectionnées.</p>
          ) : (
            <ul className="pt-2">
              {selectedPools.map((selPool) => {
                return (
                  <div className="flex gap-4 justify-center py-1">
                    <p className="flex items-center">Pool {selPool.id}</p>
                    <button
                      className="btn bg-error"
                      onClick={() =>
                        setSelectedPools(
                          selectedPools.filter(
                            (pool) => pool.id !== selPool.id,
                          ),
                        )
                      }
                    >
                      <FaXmark className="inline " scale={1.5} />
                    </button>
                  </div>
                );
              })}
            </ul>
          )}
        </div>
        <div>
          <p>Combien de pools :</p>
          <div className="flex justify-center pt-2">
            <div className="w-full max-w-xs">
              <input
                type="range"
                min={1}
                max={
                  start !== "11:00 / CE 1 6" &&
                  start !== "16:30 / CE 1 6" &&
                  start !== "11:00 - 12:00 / Test 1 pool"
                    ? 2
                    : 1
                }
                value={valLimiter}
                className="range w-full"
                onChange={(e) => handleChangeLimiter(Number(e.target.value))}
                step="1"
              />
              <div className="flex justify-between px-2.5 mt-2 text-xs w-full">
                <div className="flex flex-col text-center">
                  <span>|</span>
                  <span>1</span>
                </div>
                <div className="flex flex-col text-center">
                  <span>|</span>
                  <span>2</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div>
          <p>Sélectionne et ajoute les pools voulues</p>
          <div className="w-full flex gap-4 pt-2">
            <select
              defaultValue="Choisis une pool"
              onChange={(e) => setWhichPool(Number(e.target.value))}
              className="select w-full"
            >
              <option disabled>Choisis une pool</option>
              {pools?.map((pool) => {
                return <option value={pool.id}>{pool.id}</option>;
              })}
            </select>
            <button className="btn" onClick={handleAdding}>
              Ajouter
            </button>
          </div>
          <p>{addingMsg}</p>
        </div>
      </div>
      <div className="flex justify-end pt-4">
        <button
          className="btn"
          onClick={handleCreateSession}
          disabled={
            start === "" ||
            (start !== "11:00 / CE 1 6" &&
              start !== "16:30 / CE 1 6" &&
              start !== "11:00 - 12:00 / Test 1 pool" &&
              selectedPools?.length < 2) ||
            selectedPools.length === 0
          }
        >
          Créer la session
        </button>
      </div>
    </div>
  );
}
