import type { accountT } from "../utils/type/accountType";

export default function Profile() {
  const yourAccount: accountT = {
    username: "meh",
    email: "meh@meh.com",
    superuser: false,
    teamName: "hi",
    leader: true
  }

  return (
    <div className="page-content">
      <h1>Ton profile</h1>
      <div className="bordered bg-base-100">

      </div>
    </div>
  );
}