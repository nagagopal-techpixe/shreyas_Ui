export const STORAGE_KEYS = {
  ADMIN_TOKEN: "socadmin_adminToken",
  ROLE_USER_TOKEN: "socadmin_roleUserToken",
  REFRESH_TOKEN: "socadmin_refreshToken",

  IS_ADMIN_LOGGED_IN: "socadmin_isAdminLoggedIn",
  ADMIN_NAME: "socadmin_adminName",
  ADMIN_ROLE: "socadmin_adminRole",
  ADMIN_ACCESS: "socadmin_adminAccess",
  ADMIN_PERMISSIONS: "socadmin_adminPermissions",

  ROLE_USER_ID: "socadmin_roleUserId",
  EMPLOYEE_ID: "socadmin_employeeId",
  EMPLOYEE_NAME: "socadmin_employeeName",
  EMPLOYEE_EMAIL: "socadmin_employeeEmail",
};

export const LEGACY_STORAGE_KEYS = {
  TOKEN: "token",
  ADMIN_TOKEN: "adminToken",
  ROLE_USER_TOKEN: "roleUserToken",

  IS_ADMIN_LOGGED_IN: "isAdminLoggedIn",
  ADMIN_NAME: "adminName",
  ADMIN_ROLE: "adminRole",
  ADMIN_ACCESS: "adminAccess",
  ADMIN_PERMISSIONS: "adminPermissions",

  ROLE_USER_ID: "roleUserId",
  EMPLOYEE_ID: "employeeId",
  EMPLOYEE_NAME: "employeeName",
  EMPLOYEE_EMAIL: "employeeEmail",
};

const isValidStorageValue = (value) => {
  return value && value !== "null" && value !== "undefined";
};

export const getAuthToken = () => {
  const token =
    localStorage.getItem(STORAGE_KEYS.ADMIN_TOKEN) ||
    localStorage.getItem(STORAGE_KEYS.ROLE_USER_TOKEN) ||
    localStorage.getItem(LEGACY_STORAGE_KEYS.ADMIN_TOKEN) ||
    localStorage.getItem(LEGACY_STORAGE_KEYS.ROLE_USER_TOKEN) ||
    localStorage.getItem(LEGACY_STORAGE_KEYS.TOKEN);

  return isValidStorageValue(token) ? token : "";
};

export const setAdminAuthStorage = ({
  token,
  refreshToken,
  adminName,
  adminRole,
  accessList = [],
  permissions = {},
}) => {
  if (token) {
    localStorage.setItem(STORAGE_KEYS.ADMIN_TOKEN, token);
  }

  if (refreshToken) {
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  }

  localStorage.setItem(STORAGE_KEYS.IS_ADMIN_LOGGED_IN, "true");
  localStorage.setItem(STORAGE_KEYS.ADMIN_NAME, adminName || "Admin");
  localStorage.setItem(STORAGE_KEYS.ADMIN_ROLE, adminRole || "Super Admin");
  localStorage.setItem(STORAGE_KEYS.ADMIN_ACCESS, JSON.stringify(accessList));
  localStorage.setItem(
    STORAGE_KEYS.ADMIN_PERMISSIONS,
    JSON.stringify(permissions),
  );
};

export const setRoleUserAuthStorage = ({
  token,
  roleUserId,
  employeeId,
  employeeName,
  email,
  username,
  role,
  accessList = [],
  permissions = {},
}) => {
  if (token) {
    localStorage.setItem(STORAGE_KEYS.ROLE_USER_TOKEN, token);
  }

  localStorage.setItem(STORAGE_KEYS.IS_ADMIN_LOGGED_IN, "true");
  localStorage.setItem(
    STORAGE_KEYS.ADMIN_NAME,
    employeeName || username || "Employee",
  );
  localStorage.setItem(STORAGE_KEYS.ADMIN_ROLE, role || "Employee");
  localStorage.setItem(STORAGE_KEYS.ADMIN_ACCESS, JSON.stringify(accessList));
  localStorage.setItem(
    STORAGE_KEYS.ADMIN_PERMISSIONS,
    JSON.stringify(permissions),
  );

  localStorage.setItem(STORAGE_KEYS.ROLE_USER_ID, roleUserId || "");
  localStorage.setItem(STORAGE_KEYS.EMPLOYEE_ID, employeeId || "");
  localStorage.setItem(
    STORAGE_KEYS.EMPLOYEE_NAME,
    employeeName || username || "Employee",
  );
  localStorage.setItem(STORAGE_KEYS.EMPLOYEE_EMAIL, email || username || "");
};

export const getStoredAccessList = () => {
  const value =
    localStorage.getItem(STORAGE_KEYS.ADMIN_ACCESS) ||
    localStorage.getItem(LEGACY_STORAGE_KEYS.ADMIN_ACCESS);

  try {
    return value ? JSON.parse(value) : [];
  } catch {
    return [];
  }
};

export const getStoredPermissions = () => {
  const value =
    localStorage.getItem(STORAGE_KEYS.ADMIN_PERMISSIONS) ||
    localStorage.getItem(LEGACY_STORAGE_KEYS.ADMIN_PERMISSIONS);

  try {
    return value ? JSON.parse(value) : {};
  } catch {
    return {};
  }
};

const getStoredValue = (newKey, legacyKey) => {
  return localStorage.getItem(newKey) || localStorage.getItem(legacyKey) || "";
};

export const getStoredAdminName = () => {
  return (
    getStoredValue(STORAGE_KEYS.ADMIN_NAME, LEGACY_STORAGE_KEYS.ADMIN_NAME) ||
    "Admin"
  );
};

export const getStoredAdminRole = () => {
  return (
    getStoredValue(STORAGE_KEYS.ADMIN_ROLE, LEGACY_STORAGE_KEYS.ADMIN_ROLE) ||
    "Admin"
  );
};

export const getStoredRoleUserId = () => {
  return getStoredValue(
    STORAGE_KEYS.ROLE_USER_ID,
    LEGACY_STORAGE_KEYS.ROLE_USER_ID
  );
};

export const getStoredEmployeeId = () => {
  return getStoredValue(
    STORAGE_KEYS.EMPLOYEE_ID,
    LEGACY_STORAGE_KEYS.EMPLOYEE_ID
  );
};

export const getStoredEmployeeName = () => {
  return (
    getStoredValue(
      STORAGE_KEYS.EMPLOYEE_NAME,
      LEGACY_STORAGE_KEYS.EMPLOYEE_NAME
    ) || getStoredAdminName()
  );
};

export const getStoredEmployeeEmail = () => {
  return getStoredValue(
    STORAGE_KEYS.EMPLOYEE_EMAIL,
    LEGACY_STORAGE_KEYS.EMPLOYEE_EMAIL
  );
};

export const clearAuthStorage = () => {
  Object.values(STORAGE_KEYS).forEach((key) => {
    localStorage.removeItem(key);
  });

  Object.values(LEGACY_STORAGE_KEYS).forEach((key) => {
    localStorage.removeItem(key);
  });
};
