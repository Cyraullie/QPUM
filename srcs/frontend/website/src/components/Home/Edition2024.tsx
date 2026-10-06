import { FaArrowLeft, FaArrowRight } from "react-icons/fa";

export default function Edition2024() {
  return (
    <div className="flex px-2 h-60 carousel w-full">
      <div id="ed2024slide1" className="carousel-item relative w-full pt-20">
        <div className="w-full flex justify-center">
          <img src="/pastEditions/2024/bunny.png" />
        </div>
        <div className="absolute left-5 right-5 top-1/2 flex -translate-y-1/2 transform justify-between">
          <a href="#ed2024slide5" className="btn btn-circle"><FaArrowLeft /></a>
          <a href="#ed2024slide2" className="btn btn-circle"><FaArrowRight /></a>
        </div>
      </div>
      <div id="ed2024slide2" className="carousel-item relative w-full pt-20">
        <div className="w-full flex justify-center">
          <img src="/pastEditions/2024/bunnyMichel.png" />
        </div>
        <div className="absolute left-5 right-5 top-1/2 flex -translate-y-1/2 transform justify-between">
          <a href="#ed2024slide1" className="btn btn-circle"><FaArrowLeft /></a>
          <a href="#ed2024slide3" className="btn btn-circle"><FaArrowRight /></a>
        </div>
      </div>
      <div id="ed2024slide3" className="carousel-item relative w-full pt-20">
        <div className="w-full flex justify-center">
          <img src="/pastEditions/2024/dualSpaces.png" />
        </div>
        <div className="absolute left-5 right-5 top-1/2 flex -translate-y-1/2 transform justify-between">
          <a href="#ed2024slide2" className="btn btn-circle"><FaArrowLeft /></a>
          <a href="#ed2024slide4" className="btn btn-circle"><FaArrowRight /></a>
        </div>
      </div>
      <div id="ed2024slide4" className="carousel-item relative w-full pt-20">
        <div className="w-full flex justify-center">
          <img src="/pastEditions/2024/team1.png" />
        </div>
        <div className="absolute left-5 right-5 top-1/2 flex -translate-y-1/2 transform justify-between">
          <a href="#ed2024slide3" className="btn btn-circle"><FaArrowLeft /></a>
          <a href="#ed2024slide5" className="btn btn-circle"><FaArrowRight /></a>
        </div>
      </div>
      <div id="ed2024slide5" className="carousel-item relative w-full pt-20">
        <div className="w-full flex justify-center">
          <img src="/pastEditions/2024/winner.png" />
        </div>
        <div className="absolute left-5 right-5 top-1/2 flex -translate-y-1/2 transform justify-between">
          <a href="#ed2024slide4" className="btn btn-circle"><FaArrowLeft /></a>
          <a href="#ed2024slide1" className="btn btn-circle"><FaArrowRight /></a>
        </div>
      </div>
    </div>
  );
}