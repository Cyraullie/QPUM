import {apiRequest} from "./api";


/*

path("teams/", TeamListCreateView.as_view()),
path("teams/<int:id>/join/", join_team),
path("teams/open/", list_open_teams),
path("teams/<int:id>/", update_team),
path("teams/leave/", leave_team),
path("teams/members/<int:member_id>/kick/", kick_player),
path("teams/members/<int:member_id>/change_leader/", change_leader),
path("teams/members/<int:member_id>/accept/", accept_member),
path("teams/members/<int:member_id>/deny/", deny_member),
path("teams/leaderboard/<int:session_id>/", leaderboard),
path("teams/qualified/", list_qualified),

*/


export function getTeamsList(){
	return apiRequest(
		"/teams/open/",
		{
			method: "GET"
		}
	)
}

export function createTeam(name:string){
	return apiRequest(
		"/teams/",
		{
			method: "POST",
            body:JSON.stringify({
                name
            })

		}
	);
}


