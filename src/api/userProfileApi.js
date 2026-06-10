// src/api/userProfileApi.js
//
// Talks to the Flowable backend for the currently signed-in user's profile.
//
//   GET  /flowable-service/users/current-user-profile
//   PUT  /flowable-service/users/current-user-profile
//
// Uses the shared `api` axios instance (same as documentApi.js, etc.) so the
// Authorization header / base URL / interceptors are handled centrally.

import api from "./axiosConfig";

const ENDPOINT = "/flowable-service/users/current-user-profile";

// ---- normalization ----------------------------------------------------------
// Backend shape  ->  UI shape used everywhere in the app
// (firstname / lastname / username / mobile / initials / displayName / groups)
export function normalizeProfile(raw) {
  if (!raw || typeof raw !== "object") return raw;

  const firstname = raw.firstName ?? raw.firstname ?? "";
  const lastname  = raw.lastName  ?? raw.lastname  ?? "";
  const username  = raw.userId    ?? raw.username  ?? "";
  const mobile    = raw.mobileNo  ?? raw.mobile    ?? raw.phone ?? "";
  const displayName =
    raw.displayName ||
    [firstname, lastname].filter(Boolean).join(" ") ||
    username;

  const initials =
    ((firstname?.[0] || "") + (lastname?.[0] || "")).toUpperCase() ||
    (username ? username.slice(0, 2).toUpperCase() : "??");

  return {
    // pass-through anything else the backend may add
    ...raw,
    // canonical UI fields
    firstname,
    lastname,
    username,
    email: raw.email ?? "",
    mobile,
    displayName,
    initials,
    groups: Array.isArray(raw.groups) ? raw.groups : [],
    // also keep the raw API casing in case some component reads it
    firstName: firstname,
    lastName: lastname,
    userId: username,
    mobileNo: mobile,
  };
}

// UI shape -> backend payload for PUT.
function toApiPayload(form) {
  return {
    firstName: form.firstname ?? form.firstName ?? "",
    lastName:  form.lastname  ?? form.lastName  ?? "",
    displayName:
      form.displayName ||
      [form.firstname || form.firstName, form.lastname || form.lastName]
        .filter(Boolean)
        .join(" "),
    email:    form.email    ?? "",
    mobileNo: form.mobile   ?? form.mobileNo ?? "",
  };
}

// ---- requests ---------------------------------------------------------------
export const getCurrentUserProfile = async () => {
  try {
    const response = await api.get(ENDPOINT, {
      headers: { accept: "*/*" },
    });
    console.log("get current user profile response:", response);
    return normalizeProfile(response.data);
  } catch (error) {
    console.error("Get Current User Profile API error:", error.response || error);
    throw toCleanError(error, "Could not load your profile.");
  }
};

export const updateCurrentUserProfile = async (form) => {
  try {
    const payload = toApiPayload(form);
    const response = await api.put(ENDPOINT, payload, {
      headers: {
        accept: "*/*",
        "Content-Type": "application/json",
      },
    });
    console.log("update current user profile response:", response);

    // Some backends return the updated entity, some return 204 with no body.
    // Either way, merge what we sent so the UI updates immediately.
    const merged = { ...payload, ...(response.data || {}) };
    return normalizeProfile(merged);
  } catch (error) {
    console.error("Update Current User Profile API error:", error.response || error);
    throw toCleanError(error, "Could not save your profile.");
  }
};

// ---- error helper -----------------------------------------------------------
function toCleanError(error, fallback) {
  const status = error?.response?.status;
  const apiMsg =
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message;

  if (status === 401 || status === 403) {
    return new Error("Your session has expired. Please sign in again.");
  }
  return new Error(apiMsg || fallback);
}
