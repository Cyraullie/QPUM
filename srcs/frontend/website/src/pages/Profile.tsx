import { useRef, useState, useEffect } from "react";
import type { accountT } from "../utils/type/accountType";
import UsernameChange from "../components/Profile/UsernameChange";
import EmailChange from "../components/Profile/EmailChange";
import PasswordChange from "../components/Profile/PasswordChange";
import {
  getCurrentUser,
  getCurrentVerificationStatus,
  sendVerificationCode,
} from "../api/auth";
import { deleteAccount } from "../api/settings";

export default function Profile() {
  const [yourAccount, setYourAccount] = useState<accountT | null>(null);
  const [isVerified, setIsVerified] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [errorDeleteAccount, setErrorDeleteAccount] = useState("");
  const [errorVerificationCodeRequest, setErrorVerificationCodeRequest] =
    useState("");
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
        } else setIsVerified(true);

        const data = await getCurrentUser();

        setYourAccount(data);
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

      window.dispatchEvent(new Event("authChange"));

      deleteModalRef.current?.close();
    } catch (err) {
      if (err instanceof Error) {
        setErrorDeleteAccount(err.message);
      }
    }
  }

  async function handleVerificationCodeRequest() {
    try {
      await sendVerificationCode();
      setErrorVerificationCodeRequest("email envoyé");
    } catch (err) {
      if (err instanceof Error) {
        setErrorVerificationCodeRequest(err.message);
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
      {isVerified === false ? (
        <div
          role="alert"
          className="alert alert-warning alert-vertical sm:alert-horizontal mb-6"
        >
          <div className="text-left">
            <h3 className="font-bold">
              Dernière étape : vérifie ton adresse email
            </h3>
            <p>
              Tant que ton email n'est pas vérifié, tu ne peux ni créer ou
              rejoindre une équipe, ni participer au quiz. Le code a été envoyé
              à <strong>{yourAccount.email}</strong>.
            </p>
            <p className="text-sm mt-2">
              📬 Rien reçu ? Regarde dans tes spams.
              <br />
              ⏱️ Le code expire au bout de quelques minutes : utilise-le vite,
              ou demandes-en un nouveau.
            </p>
          </div>
        </div>
      ) : null}
      <div className="bordered bg-base-100 p-8 px-14 grid grid-cols-3 gap-2">
        {isVerified === false ? (
          <>
            <p>Pas vérifié</p>
            <div>
              <p
                className={
                  "items-center " +
                  (errorVerificationCodeRequest === "email envoyé"
                    ? "text-green-500"
                    : "text-error ")
                }
              >
                {errorVerificationCodeRequest}
              </p>
            </div>
            <button className="btn" onClick={handleVerificationCodeRequest}>
              Envoyer un mail de vérification
            </button>
          </>
        ) : null}
        <p className="font-black flex items-center">Ton pseudo</p>
        <p className="flex items-center">{yourAccount.username}</p>
        <button
          className="btn"
          onClick={() => usernameModalRef.current?.showModal()}
        >
          Modifier
        </button>
        <UsernameChange usernameModalRef={usernameModalRef} />

        <p className="font-black flex items-center">Ton adresse email</p>
        <p className="flex items-center">{yourAccount.email}</p>
        <button
          className="btn"
          onClick={() => emailModalRef.current?.showModal()}
        >
          Modifier
        </button>
        <EmailChange
          accountEmail={yourAccount.email}
          emailModalRef={emailModalRef}
        />

        <p className="font-black flex items-center">Ton mot de passe</p>
        <p className="flex items-center">******</p>
        <button
          className="btn"
          onClick={() => passwordModalRef.current?.showModal()}
        >
          Modifier
        </button>
        <PasswordChange passwordModalRef={passwordModalRef} />

        <div className="p-4 col-span-2 col-start-2">
          <button
            className="btn w-full"
            onClick={() => deleteModalRef.current?.showModal()}
          >
            Supprimer ton compte
          </button>

          {errorDeleteAccount && (
            <p className="text-error text-center mt-2">{error}</p>
          )}

          <dialog id="deleteModal" ref={deleteModalRef} className="modal">
            <div className="modal-box p-8 px-10">
              <h2>Veux tu vraiment supprimer ton compte ?</h2>
              <p className="text-left p-2">
                Tu ne feras plus partie d'aucune équipe et tu ne pourras donc
                pas participer à l'événement.
              </p>
              <div className="modal-action">
                <button
                  className="btn"
                  onClick={() => deleteModalRef.current?.close()}
                >
                  {" "}
                  Annuler
                </button>
                <button className="btn" onClick={handleAccountDelete}>
                  {" "}
                  Confirmer
                </button>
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
