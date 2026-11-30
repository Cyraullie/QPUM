import { FaArrowRight } from "react-icons/fa";
import { NavLink } from "react-router";

export default function Admin() {
  return (
    <>
      <div className="max-lg:hidden">
        <div className=" page-content">
          <div className="grid grid-cols-2 gap-8 py-4">
            <div className="bordered p-4 bg-base-100 pb-8">
              <h1 className="text-center">Gestion des questions</h1>
              <div className="flex justify-center">
                <NavLink to={"/database"} className="btn">
                  <FaArrowRight />
                </NavLink>
              </div>
            </div>
            <div className="bordered p-4 bg-base-100 pb-8">
              <h1 className="text-center">Gestion des comptes</h1>
              <div className="flex justify-center">
                <NavLink to={"/account-mgmt"} className="btn">
                  <FaArrowRight />
                </NavLink>
              </div>
            </div>
            <div className="bordered p-4 bg-base-100 pb-8">
              <h1 className="text-center">Gestion des sessions</h1>
              <div className="flex justify-center">
                <NavLink to={"/session-mgmt"} className="btn">
                  <FaArrowRight />
                </NavLink>
              </div>
            </div>
            <div className="bordered p-4 bg-base-100 pb-8">
              <h1 className="text-center">Gestion des équipes</h1>
              <div className="flex justify-center">
                <NavLink to={"/team-mgmt"} className="btn">
                  <FaArrowRight />
                </NavLink>
              </div>
            </div>
            <div className="bordered p-4 bg-base-100 col-span-2 pb-8">
              <h1 className="text-center">Lancer une session</h1>
              <div className="flex justify-center">
                <NavLink to={"/ingame-mgmt"} className="btn">
                  <FaArrowRight />
                </NavLink>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className=" text-center lg:hidden flex mt-20 justify-center flex-col gap-6 mx-10">
        <p className="text-error font-bold">Cet écran est trop petit !</p>
      </div>
    </>
  );
}
