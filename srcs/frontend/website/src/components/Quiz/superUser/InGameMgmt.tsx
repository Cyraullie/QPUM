
import createFakeSessions from "../../../utils/testFunction/createFakeSessions";
import type { sessionT } from "../../../utils/type/sessionType";



export default function InGameMgmt() {
  const sessions: sessionT[] = createFakeSessions();

	function launchSession() {
		//TODO: for the back
		console.log("launch session")
	}

  return (
    <div className="page-content">
      <h1>In game managment</h1>
      {
        sessions.map((session) => {
          return (
            <div className="bordered bg-base-100 collapse mt-4">
          <div  className="collapse-title flex items-center gap-6 justify-center">
            <h3 className="flex items-center">{session.id + 1}.
               {session.start} - {session.end} 
                {session.room}
            <button onClick={launchSession}></button></h3>
          </div>
          </div>
        );
        })
      }
    </div>
  );
}
