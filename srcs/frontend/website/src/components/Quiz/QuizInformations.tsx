import { useRef, useState } from "react";
import GameRules from "./GameRules";
import ListTeam from "./ListTeam";

export default function QuizInformations() {
	const [hasClicked, setHasClicked] = useState<boolean>(false);
	const confirmModalRef = useRef<HTMLDialogElement>(null);



	function handleReady() {
		//TODO: for the back -> make this function to update ready status of the team
		setHasClicked(true);
	}

	return (
		<div className="page-content grid grid-cols-3 gap-10 py-4" >
			<ListTeam isInfo={true} />
			<div className="col-span-2 flex flex-col">
				<GameRules />
				<div className="flex justify-center items-center flex-1  flex-col">
					<p className="text-center p-4">Êtes-vous prêts ? Cliquez ci-dessous !</p>
					<button className={"btn " + (hasClicked ? " btn-disabled" : "")} onClick={() => confirmModalRef.current?.showModal()}>Cliquez ici !</button>
					<dialog ref={confirmModalRef} id="my_modal_1" className="modal">
						<div className="modal-box">
							<h3 className="font-bold text-lg">Êtes-vous vraiment prêts ?</h3>
							<p className="py-4">
								Si vous confirmez, vous ne reviendrez pas en arrière.
								<br />
								Appuyez sur ESC pour annuler.
							</p>
							<div className="modal-action">
								<form method="dialog">
									{/* if there is a button in form, it will close the modal */}
									<button className="btn" onClick={handleReady}>Confirmer</button>
								</form>
							</div>
						</div>
					</dialog>
				</div>
			</div>
		</div>
	);
}