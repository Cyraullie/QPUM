import { useState, useEffect } from "react";
import type { sessionT } from "../../utils/type/sessionType";
import { RxCross2 } from "react-icons/rx";
import { getSessionList, registerSession, unregisterSession } from "../../api/session";

export default function Planning() {
	const [selectedSess, setSelecredSess] = useState<sessionT>();
	
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [sessions, setSessions] = useState<sessionT[] | null>(null);

	async function sendSelectedSessions() {
		console.log("Session selectionnée: " + selectedSess?.code);
		if (selectedSess == undefined)
			return;
		await registerSession(selectedSess?.code);
		loadSessions();
	}

	async function handleUnregisterSession(sessionCode:string) {
		await unregisterSession(sessionCode);
		loadSessions();
	}

	async function loadSessions() {
		try {
			setError("");
			const data = await getSessionList();
			setSessions(data);
		} catch (err) {
			if (err instanceof Error) {
			setError(err.message);
			}
		} finally {
			setLoading(false);
		}
	}


	useEffect(() => {
		loadSessions();
	}, []);

	if (loading) {
		return (
		<div className="page-content">
			<p>Chargement...</p>
		</div>
		);
	}

	if (error || !sessions) {
		return (
		<div className="page-content">
			<p>Impossible de charger la liste des comptes</p>
		</div>
		);
	}

	return (
		<div>
		<h2>Choisis un slot disponible</h2>
		<p>
			Si tu es le chef de ton équipe tu peux cliquer sur un slot encore libre
			pour rejoindre une phase de pool
		</p>
		<div className="flex flex-col my-10 gap-4 bg-base-100 p-4 rounded-2xl">
			<table className="table">
			{/* head */}
			<thead>
				<tr>
				<th></th>
				<th>Horaires</th>
				<th>Salle</th>
				<th>Nb de participants</th>
				</tr>
			</thead>
			<tbody>
				{sessions.map((session: sessionT) => {
				return (
					<tr
					className={
						session.registered ? "bg-accent text-accent-content" : "" + " rounded-2xl"
					}
					>
					<td>
						{session.registered ? (
						<button className="btn btn-ghost p-1" onClick={() => handleUnregisterSession(session.code)}>
							<RxCross2 />
						</button>
						) : (
						<input
							type="radio"
							name="choice"
							className="radio radio-neutral"
							onClick={() => setSelecredSess(session)}
							disabled={
							session.nb_teams < session.max_teams && session.status == "C" ? false : true
							}
						/>
						)}
					</td>
					<td>
						{session.start}-{session.end}
					</td>
					<td>{session.room}</td>
					<td

					> <p className={
						session.nb_teams < session.max_teams
						? " text-center bg-success text-base-content rounded-2xl"
						: "text-center bg-error text-base-content rounded-2xl"
					}>
						{session.nb_teams}/{session.max_teams}
						</p>
					</td>
					</tr>
				);
				})}
			</tbody>
			</table>
			<button className="btn mx-auto" onClick={() => sendSelectedSessions()}>Réserver</button>
		</div>
		</div>
	);
}
