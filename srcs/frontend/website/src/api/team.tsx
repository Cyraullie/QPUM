import {apiRequest} from "./api";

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

export function kickPlayer(member_id:number){
	return apiRequest(
		"/teams/members/" + member_id + "/kick/",
		{
			method: "POST"
		}
	)
}

export function acceptPlayer(member_id:number){
	return apiRequest(
		"/teams/members/" + member_id + "/accept/",
		{
			method: "POST"
		}
	)
}

export function leaveTeam(){
	return apiRequest(
		"/teams/leave/",
		{
			method: "POST"
		}
	)
}

export function joinTeam(team_id:number)
{
	return apiRequest(
		"/teams/" + team_id + "/join/",
		{
			method: "POST"
		}
	)
}

export function leaderList()
{
	return apiRequest(
		"/users/leader/",
		{
			method: "GET"
		}
	)
}

export function getPendingTeams()
{
	return apiRequest(
		"/users/teams/",
		{
			method: "GET"
		}
	)
}

export function modifyTeamName(team_id:number, name:string)
{
	return apiRequest(
		"/teams/" + team_id + "/",
		{
			method: "PATCH",
            body:JSON.stringify({
                name
            })
		}
	)
}