const STORAGE_KEY = "authenticatedUser";
const GROUPS_KEY = "userGroups";

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};
export const setStoredUser = (user, groups) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    localStorage.setItem(GROUPS_KEY, JSON.stringify(groups));
  } catch {
  }
};
export const clearStoredUser = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(GROUPS_KEY);
  } catch {
  }
};

export const getInitials = (user) => {
  if (user.firstname && user.lastname) {
    return (user.firstname[0] + user.lastname[0]).toUpperCase();
  }
  if (user.username) {
    return user.username.slice(0, 2).toUpperCase();
  }
  return "??";
};
