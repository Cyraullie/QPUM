import { useRef, useState, useEffect, type KeyboardEvent } from "react";
import type { accountT } from "../utils/type/accountType";
import UsernameChange from "../components/Profile/UsernameChange";
import EmailChange from "../components/Profile/EmailChange";
import PasswordChange from "../components/Profile/PasswordChange";
import { getCurrentUser, getCurrentVerificationStatus, sendVerificationCode } from "../api/auth";
import { deleteAccount } from "../api/settings";

export default function Profile() {
	const [yourAccount, setYourAccount] = useState<accountT | null>(null);
	const [isVerified, setIsVerified] = useState<boolean | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [errorDeleteAccount, setErrorDeleteAccount] = useState("");
	const [errorVerificationCodeRequest, setErrorVerificationCodeRequest] = useState("");
	const deleteModalRef = useRef<HTMLDialogElement>(null);
	const usernameModalRef = useRef<HTMLDialogElement>(null);
	const emailModalRef = useRef<HTMLDialogElement>(null);
	const passwordModalRef = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		async function loadAccount() {
			try {
				setError("");

				const verification = await getCurrentVerificationStatus();

				if (!verification.email_verified) {
					setIsVerified(false);
					return;
				}

				setIsVerified(true);

				const data = await getCurrentUser();

				if (data.length === 0) {
					throw new Error("No account found");
				}

				setYourAccount(data[0]);
			} catch (err) {
				if (err instanceof Error) {
					setError(err.message);
				}
			} finally {
				setLoading(false);
			}
		}

		loadAccount();

		window.addEventListener("authChange", loadAccount);

		return () => {
			window.removeEventListener("authChange", loadAccount);
		};
	}, []);

	async function handleAccountDelete() {
		try {
			setErrorDeleteAccount("");

			await deleteAccount();

			window.dispatchEvent(
				new Event("authChange")
			);

			deleteModalRef.current?.close()
		} catch (err) {
			if (err instanceof Error) {
				setErrorDeleteAccount(err.message);
				console.log(err.message);
			}
		}
	}

	async function handleVerificationCodeRequest() {
		try {
			setErrorVerificationCodeRequest("");

			await sendVerificationCode();
		} catch (err) {
			if (err instanceof Error) {
				setErrorVerificationCodeRequest(err.message);
				console.log(err.message);
			}
		}
	}

	if (loading) {
		return (
			<div className="page-content">
				<p>Chargement...</p>
			</div>
		);
	}

	if (isVerified === false) {
		return (
			<div className="page-content">
				<h1>Ton profil</h1>
				<p>Not verified</p>

				{errorVerificationCodeRequest && (
				<p className="text-error text-center mt-2">
					{error}
				</p>
				)}

				<button className="btn" onClick={handleVerificationCodeRequest}>Envoyer un mail de vérification</button>
			</div>
		);
	}

	if (error || !yourAccount) {
		return (
			<div className="page-content">
				<p>{"Impossible de charger le profil"}</p>
			</div>
		);
	}

	return (
		<div className="page-content">
			<h1>Ton profil</h1>
			<div className="bordered bg-base-100 p-8 px-14 grid grid-cols-3 gap-2">
				<p className="font-black flex items-center">Ton pseudo</p>
				<p className="flex items-center">{yourAccount.username}</p>
				<button className="btn" onClick={() => usernameModalRef.current?.showModal()}>Modifier</button>
				<UsernameChange usernameModalRef={usernameModalRef} />

        <p className="font-black flex items-center">Ton adresse email</p>
        <p className="flex items-center">{yourAccount.email}</p>
        <button className="btn" onClick={() => emailModalRef.current?.showModal()}>Modifier</button>
        <EmailChange accountEmail={yourAccount.email} emailModalRef={emailModalRef} />

        <p className="font-black flex items-center">Ton mot de passe</p>
        <p className="flex items-center">******</p>
        <button className="btn" onClick={() => passwordModalRef.current?.showModal()}>Modifier</button>
        <PasswordChange passwordModalRef={passwordModalRef} />

				<div className="p-4 col-span-2 col-start-2">
					<button className="btn w-full" onClick={() => deleteModalRef.current?.showModal()}>Supprimer ton compte</button>

					{errorDeleteAccount && (
					<p className="text-error text-center mt-2">
						{error}
					</p>
					)}

					<dialog id="deleteModal" ref={deleteModalRef} className="modal">
						<div className="modal-box p-8 px-10">
							<h2>Veux tu vraiment supprimer ton compte ?</h2>
							<p className="text-left p-2">Tu ne feras plus partie d'aucune équipe et tu ne pourras donc pas participer à l'événement.</p>
							<div className="modal-action">
								<button className="btn" onClick={() => deleteModalRef.current?.close()}> Annuler</button>
								<button className="btn" onClick={handleAccountDelete}> Confirmer</button>
							</div>
						</div>
						<form method="dialog" className="modal-backdrop">
							<button>close</button>
						</form>
					</dialog>
				</div>
			</div>
		</div>
	);
}
