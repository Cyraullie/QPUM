import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../api/auth";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      await forgotPassword(email);
      setMessage(
        "Si un compte correspond à cette adresse, un e-mail de réinitialisation a été envoyé.",
      );
    } catch {
      setError("Une erreur est survenue. Réessaie plus tard.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-xl p-8 shadow-lg bg-base-200">
        <h1 className="text-2xl font-bold text-center mb-2">
          Mot de passe oublié ?
        </h1>

        <p className="text-center mb-6 opacity-70">
          Entre ton adresse e-mail pour recevoir un lien de réinitialisation.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="email"
            className="input input-bordered w-full"
            placeholder="Adresse e-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {message && <p className="text-success text-sm">{message}</p>}

          {error && <p className="text-error text-sm">{error}</p>}

          <button type="submit" className="btn w-full" disabled={loading}>
            {loading ? "Envoi..." : "Envoyer le lien"}
          </button>
        </form>

        <div className="text-center mt-6">
          <Link to="/login" className="link">
            Retour à la connexion
          </Link>
        </div>
      </div>
    </div>
  );
}
