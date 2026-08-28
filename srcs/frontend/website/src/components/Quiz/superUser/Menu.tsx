import AddPool from "./AddPool";
import AddQuestion from "./AddQuestion";
import QuestionsDatabase from "./QuestionsDatabase";

export default function Menu() {


	return (
		<div className="flex flex-col gap-8">
			<div className="border rounded-2xl collapse collapse-arrow mt-4">
				<input type="checkbox" name="profile-radio" />
				<div className="collapse-title flex items-center gap-6 justify-center">
					<h1 className="text-center">Gestion des questions</h1>
				</div>
				<div className="collapse-content">
					<AddQuestion />
					<AddPool />
					<QuestionsDatabase />
				</div>
			</div>
			<div className="border rounded-2xl collapse collapse-arrow ">
				<input type="checkbox" name="profile-radio" />
				<div className="collapse-title flex items-center gap-6 justify-center">
					<h1 className="text-center">Gestion des inscriptions et comptes</h1>
				</div>
				<div className="collapse-content">
				</div>
			</div>
		</div >
	);
}