import { FaArrowLeft, FaCheck } from "react-icons/fa";
import createFakeAccountList from "../../../utils/testFunction/createFakeAccountList";
import { FaXmark } from "react-icons/fa6";
import { NavLink } from "react-router-dom";

export default function AccountMgmt() {
	const fakeAccountList = createFakeAccountList();

	function makeOrNotSuperuser() {
		//TODO: for the back
		console.log("superuser");
	}
	return (
		<div className="page-content">
			<div className="flex items-center">
				<NavLink to={"/quiz"} className="btn bg-base-100 absolute">
					<FaArrowLeft />
				</NavLink>
				<h1 className="w-full justify-center text-center">Gérer les comptes</h1>
			</div>
			<table className="w-full">
				<thead>
					<tr>
						<th className="text-center p-4">Pseudonyme</th>
						<th className="text-center p-4">Adresse email</th>
						<th className="text-center p-4">Nom d'équipe</th>
						<th className="text-center p-4">Chef d'équipe</th>
						<th className="text-center p-4">Admin</th>
					</tr>
				</thead>
				<tbody className="bg-base-100">
					{fakeAccountList.map((account) => {
						return (
							<tr className="p-4 border-t-2 border-base-200">
								<td className="text-center p-2">{account.username}</td>
								<td className="text-center p-2">{account.email}</td>
								<td className="text-center p-2">{account.superuser || !account.teamName ? <p className="text-error">Pas d'équipe</p> : (account.teamName)}</td>
								<td className="text-center p-2">{account.leader ? <FaCheck className="inline bg-success rounded-2xl p-1 h-6 w-6" /> : <FaXmark className="inline bg-error p-1 rounded-2xl h-6 w-6" />}</td>
								<td className="text-center p-2">
									<div className="dropdown dropdown-bottom dropdown-end">
										<div tabIndex={0} role="button" className="btn">{account.superuser ? "Ne plus être admin" : "Donner les droits admin"}</div>
										<ul tabIndex={-1} className="dropdown-content menu bg-base-100 rounded-box z-1 w-52 p-2 shadow-sm">
											<button className="btn " onClick={makeOrNotSuperuser}>Confirmer</button>
										</ul>
									</div>
								</td>
							</tr>
						);
					})
					}
				</tbody>
			</table>
		</div>
	);
}
