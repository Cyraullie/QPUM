import { useState } from "react";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";

export default function Edition2025() {
  const slides: string[] = [
    "lastWinner",
    "mc1",
    "roomFace1",
    "team1",
    "roomFace2",
    "mc2",
    "roomFace3",
    "roomBack1",
    "team2",
    "roomFace4",
    "team3",
    "roomFace5",
    "teachers",
    "roomBack2",
    "roomFace6",
    "team4",
    "roomFace7",
    "winners",
  ];
  const [counter, setCounter] = useState<number>(0);

  function handleLeftBtn() {
    if (counter === 0) setCounter(slides.length - 1);
    else setCounter(counter - 1);
  }

  function handleRightBtn() {
    if (counter === slides.length - 1) setCounter(0);
    else setCounter(counter + 1);
  }
  return (
    <div className="flex px-2 h-100 max-sm:h-30 sm:max-lg:h-60 carousel w-full items-center justify-between gap-4">
      <button className="btn" onClick={handleLeftBtn}>
        <FaArrowLeft />
      </button>
      <div className="h-100 max-sm:h-30 sm:max-lg:h-60">
        <img
          className="h-100 max-sm:h-30 sm:max-lg:h-60"
          src={"/pastEditions/2025/" + slides[counter] + ".webp"}
        />
      </div>
      <button className="btn" onClick={handleRightBtn}>
        <FaArrowRight />
      </button>
    </div>
  );
}
