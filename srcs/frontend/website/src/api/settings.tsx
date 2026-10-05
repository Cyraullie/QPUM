import {apiRequest} from "./api";

export function updateUsername(
    username:string,
){
    return apiRequest(
        "/users/update/",
        {
            method:"PATCH",
            body:JSON.stringify({
                username,
            })
        }
    );
}

export function updateEmail(
    email:string,
){
    return apiRequest(
        "/users/update/",
        {
            method:"PATCH",
            body:JSON.stringify({
                email,
            })
        }
    );
}

export function updatePassword(
    old_password:string,
    new_password:string,
    new_password2:string,
){
    return apiRequest(
        "/users/password/",
        {
            method:"PATCH",
            body:JSON.stringify({
                old_password,
                new_password,
                new_password2,
            })
        }
    );
}

export function deleteAccount() {
    return apiRequest(
        "/users/delete/",
        {
            method:"DELETE",
        }
    );
}