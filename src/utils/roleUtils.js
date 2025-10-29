// Get user role from sessionStorage (set during login)
export const getUserRole = () => {
  try {
    const role = sessionStorage.getItem("userRole");
    return role;
  } catch (error) {
    return null;
  }
};

// Get user name from sessionStorage (set during login)
export const getUserName = () => {
  try {
    const firstName = sessionStorage.getItem("userFirstName");
    const lastName = sessionStorage.getItem("userLastName");
    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    }
    return firstName || lastName || "Admin";
  } catch (error) {
    return "Admin";
  }
};

// Check if user is superadmin
export const isSuperAdmin = () => {
  try {
    const role = getUserRole();
    return role === "superadmin";
  } catch (error) {
    return false;
  }
};

// Check if user is admin or superadmin
export const isAdminOrSuperAdmin = () => {
  try {
    const role = getUserRole();
    return role === "admin" || role === "superadmin";
  } catch (error) {
    return false;
  }
};

// Synchronous versions for backward compatibility
export const getUserRoleSync = () => {
  return getUserRole();
};

export const isSuperAdminSync = () => {
  return isSuperAdmin();
};

export const isAdminOrSuperAdminSync = () => {
  return isAdminOrSuperAdmin();
};