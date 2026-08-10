import ListTeam from "../components/Quiz/ListTeam";

export default function Quiz() {
	return (
    <div className="h-screen page-content">
      <div className="grid grid-cols-3">
        <ListTeam />
      </div>
    </div>
  );
}