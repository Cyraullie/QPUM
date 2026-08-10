export default function ListTeam() {
  const teams = [
    {
      name: "carotte",
      leader: "idk",
      point: 34
    },
    {
      name: "courgette",
      leader: "idk1",
      point: 46
    },
    {
      name: "concombre",
      leader: "idk2",
      point:19
    },
    {
      name: "courge",
      leader: "idk3",
      point: 45
    },
    {
      name: "cucurbitacé",
      leader: "idk4",
      point:3
    },

  ]
	return (
    <div className="h-screen border border-accent rounded-2xl my-10">
      {teams.map((team) => (
        <div className="flex justify-between p-4" key={teams.indexOf(team)}>
          <div>{team.name}</div>
          <div>{team.point}</div>
        </div>
      ))
      }
    </div>
  );
}