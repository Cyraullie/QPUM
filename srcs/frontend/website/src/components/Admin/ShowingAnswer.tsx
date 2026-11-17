import { useState } from "react";
import { FaCheck, FaPen } from "react-icons/fa";
import { FaXmark } from "react-icons/fa6";
import type { answerT } from "../../utils/type/answerType";
import { updateQuestion } from "../../api/question";

export default function ShowingAnswers({
  questionId,
  answers,
  loadData,
}: {
  questionId: number;
  answers: answerT[];
  loadData: () => void;
}) {
  const [newAnswer, setNewAnswer] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");
  const [editingCorrect, setEditingCorrect] = useState(false);

  function startEditing(answer: answerT) {
    setEditingId(answer.id);
    setEditingText(answer.answer);
  }

  async function handleCreate() {
    if (!newAnswer.trim()) return;

    await updateQuestion(questionId, undefined, [
      ...answers.map((answer) => ({
        answer: answer.answer,
      })),
      {
        answer: newAnswer,
      },
    ]);

    setNewAnswer("");
    loadData();
  }

  async function handleUpdate() {
    if (editingId === null || !editingText.trim()) return;

    await updateQuestion(
      questionId,
      undefined,
      answers.map((answer) => ({
        answer: answer.id === editingId ? editingText : answer.answer,
      })),
    );

    setEditingId(null);
    loadData();
  }

  async function handleDelete(answerId: number) {
    await updateQuestion(
      questionId,
      undefined,
      answers
        .filter((answer) => answer.id !== answerId)
        .map((answer) => ({
          answer: answer.answer,
        })),
    );

    loadData();
  }

  return (
    <div className="flex flex-col gap-2">
      {answers.map((answer) => (
        <div
          key={answer.id}
          className="flex items-center gap-2 border-t border-base-200 p-2"
        >
          {editingId === answer.id ? (
            <>
              <input
                className="input input-bordered flex-1"
                value={editingText}
                onChange={(e) => setEditingText(e.target.value)}
              />

              <label className="flex items-center gap-1">
                <input
                  type="checkbox"
                  className="checkbox checkbox-success"
                  checked={editingCorrect}
                  onChange={(e) => setEditingCorrect(e.target.checked)}
                />
                Correcte
              </label>

              <button className="btn btn-success" onClick={handleUpdate}>
                <FaCheck />
              </button>

              <button className="btn" onClick={() => setEditingId(null)}>
                <FaXmark />
              </button>
            </>
          ) : (
            <>
              <p className={"flex-1 rounded p-2"}>{answer.answer}</p>

              <button className="btn" onClick={() => startEditing(answer)}>
                <FaPen />
              </button>

              <button
                className="btn bg-error"
                onClick={() => handleDelete(answer.id)}
              >
                <FaXmark />
              </button>
            </>
          )}
        </div>
      ))}

      <div className="mt-3 flex items-center gap-2 border-t border-base-200 p-2">
        <input
          className="input input-bordered flex-1"
          placeholder="Nouvelle réponse"
          value={newAnswer}
          onChange={(e) => setNewAnswer(e.target.value)}
        />

        <button className="btn btn-primary" onClick={handleCreate}>
          Ajouter
        </button>
      </div>
    </div>
  );
}
