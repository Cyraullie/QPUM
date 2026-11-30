export default function GameRules() {
  return (
    <div className="flex flex-col bordered w-full p-6 bg-base-100 gap-3">
      <h2>Règles du jeu et système de points</h2>

      <p>
        Chaque bonne réponse rapporte <strong>20 points</strong>, avec un
        multiplicateur selon votre série :
      </p>

      <ul className="list-disc pl-6">
        <li>×1,00 : 20 points</li>
        <li>×1,05 : 21 points</li>
        <li>×1,10 : 22 points</li>
        <li>×1,15 : 23 points</li>
      </ul>

      <p>
        Chaque équipe dispose de <strong>4 vies</strong>. Une mauvaise réponse
        fait perdre une vie. Si une question n'est pas résolue avant la fin du
        temps imparti, la série de bonnes réponses est réinitialisée.
      </p>

      <p>
        Seul l'administrateur peut passer une question. Dans ce cas, les points
        gagnés sur cette question sont annulés et la série revient à son état
        précédent.
      </p>

      <p>Au changement de pool, le multiplicateur revient à ×1,00.</p>
    </div>
  );
}
