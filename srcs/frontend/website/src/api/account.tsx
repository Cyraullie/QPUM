import { apiRequest } from "./api";

export function getAccountList() {
  return apiRequest("/users/", {
    method: "GET",
  });
}

export function superuser(user_id: number) {
  return apiRequest("/users/" + user_id + "/", {
    method: "POST",
  });
}

export function deleteUser(user_id: number) {
  return apiRequest("/users/" + user_id + "/delete/", {
    method: "DELETE",
  });
}
