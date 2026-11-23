import { useState, type FormEvent } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { resetPassword } from "../api/auth";

export default function ResetPassword() {
  const { uid, token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!uid || !token) {
      setError("Lien de réinitialisation invalide.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);

    try {
      await resetPassword(uid, token, password);
      navigate("/login", {
        state: { message: "Ton mot de passe a été modifié." },
      });
    } catch {
      setError("Le lien est invalide ou a expiré.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-xl p-8 shadow-lg bg-base-200">
        <h1 className="text-2xl font-bold text-center mb-6">
          Nouveau mot de passe
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="password"
            className="input input-bordered w-full"
            placeholder="Nouveau mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <input
            type="password"
            className="input input-bordered w-full"
            placeholder="Confirmer le mot de passe"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          {error && <p className="text-error text-sm">{error}</p>}

          <button type="submit" className="btn w-full" disabled={loading}>
            {loading ? "Modification..." : "Modifier le mot de passe"}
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
