import { apiRequest } from "./api";

export function login(username: string, password: string) {
  return apiRequest("/login/", {
    method: "POST",
    body: JSON.stringify({
      username,
      password,
    }),
  });
}

export function logout() {
  return apiRequest("/logout/", {
    method: "POST",
  });
}

export function register(
  username: string,
  email: string,
  password: string,
  re_password: string,
) {
  return apiRequest("/register/", {
    method: "POST",
    body: JSON.stringify({
      username,
      email,
      password,
      re_password,
    }),
  });
}

export function verifyEmail(id: string, token: string) {
  return apiRequest("/token_verify/", {
    method: "POST",
    body: JSON.stringify({
      id,
      token,
    }),
  });
}

export function getCurrentVerificationStatus() {
  return apiRequest("/users/verification_status/", {
    method: "GET",
  });
}

export function getCurrentUser() {
  return apiRequest("/users/me/");
}

export function sendVerificationCode() {
  return apiRequest("/email_send/", {
    method: "POST",
  });
}

export function forgotPassword(email: string) {
  return apiRequest("/auth/forgot-password/", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function resetPassword(uid: string, token: string, password: string) {
  return apiRequest("/auth/reset-password/", {
    method: "POST",
    body: JSON.stringify({
      uid,
      token,
      password,
    }),
  });
}
