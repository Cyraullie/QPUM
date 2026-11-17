import { useRef, useState } from "react";
import GameRules from "./GameRules";
import ListTeam from "./ListTeam";
import type { QuizState } from "../../api/context/QuizType";

export default function QuizInformations({
  superuser,
  regie,
  code,
  sendJson,
  quizState,
  setInfoStage,
}: {
  superuser: boolean;
  regie: boolean;
  code: string | null;
  sendJson: (action: string, message?: object) => void;
  quizState: QuizState;
  setInfoStage: (test: boolean) => void;
}) {
  const [hasClicked, setHasClicked] = useState<boolean>(false);
  const [hasClickedStart, setHasClickedStart] = useState<boolean>(false);
  const confirmModalRef = useRef<HTMLDialogElement>(null);
  const confirmModalStartRef = useRef<HTMLDialogElement>(null);

  function handleReady() {
    sendJson("get_ready");
    setHasClicked(true);
  }

  function handleStart() {
    sendJson("start");
    setInfoStage(false);
    setHasClickedStart(true);
  }

  return (
    <>
      <div className="max-lg:hidden">
        <div className="grid grid-cols-3 gap-10 py-4">
          <ListTeam
            isInfo={true}
            superuser={superuser}
            regie={regie}
            leaderboard={quizState.leaderboard}
            readyCount={quizState.readyCount}
          />
          <div className="col-span-2 flex flex-col">
            <GameRules />
            <div className="flex justify-center items-center flex-1  flex-col">
              <p className="text-center p-4">
                {superuser
                  ? "Prêt à lancer la partie ? Cliquez ci-dessous !"
                  : regie
                    ? "Entrez ce code pour rejoindre la session"
                    : "Êtes-vous prêts ? Cliquez ci-dessous !"}
              </p>
              {regie || superuser ? <p className="font-black">{code}</p> : ""}
              {superuser ? (
                <button
                  className={"btn " + (hasClickedStart ? " btn-disabled" : "")}
                  onClick={() => confirmModalStartRef.current?.showModal()}
                >
                  Lancer la partie !
                </button>
              ) : (
                <button
                  className={"btn " + (hasClicked ? " btn-disabled" : "")}
                  onClick={() => confirmModalRef.current?.showModal()}
                >
                  Cliquez ici !
                </button>
              )}
              {superuser && !regie ? (
                <dialog
                  ref={confirmModalStartRef}
                  id="my_modal_1"
                  className="modal"
                >
                  <div className="modal-box">
                    <h3 className="font-bold text-lg">
                      Êtes-vous vraiment prêts ?
                    </h3>
                    <p className="py-4">
                      Si vous confirmez, vous ne reviendrez pas en arrière.
                      <br />
                      Appuyez sur ESC pour annuler.
                    </p>
                    <div className="modal-action">
                      <form method="dialog">
                        {/* if there is a button in form, it will close the modal */}
                        <button className="btn" onClick={handleStart}>
                          C'est parti !
                        </button>
                      </form>
                    </div>
                  </div>
                </dialog>
              ) : (
                <dialog ref={confirmModalRef} id="my_modal_1" className="modal">
                  <div className="modal-box">
                    <h3 className="font-bold text-lg">
                      Êtes-vous vraiment prêts ?
                    </h3>
                    <p className="py-4">
                      Si vous confirmez, vous ne reviendrez pas en arrière.
                      <br />
                      Appuyez sur ESC pour annuler.
                    </p>
                    <div className="modal-action">
                      <form method="dialog">
                        {/* if there is a button in form, it will close the modal */}
                        <button className="btn" onClick={handleReady}>
                          Confirmer
                        </button>
                      </form>
                    </div>
                  </div>
                </dialog>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className=" text-center lg:hidden flex mt-20 justify-center flex-col gap-6 mx-10">
        <p className="text-error font-bold">Cet écran est trop petit !</p>
      </div>
    </>
  );
}
