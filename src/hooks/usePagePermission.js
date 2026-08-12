import { useMemo } from "react";
import {
  STORAGE_KEYS,
  LEGACY_STORAGE_KEYS,
  getStoredAccessList,
  getStoredPermissions,
} from "../constants/storageKeys";
import {
  DEFAULT_PERMISSION,
  FULL_PERMISSION,
  isSuperAdminRole,
  normalizeText,
} from "../constants/permissions";

const getStoredRole = () => {
  return (
    localStorage.getItem(STORAGE_KEYS.ADMIN_ROLE) ||
    localStorage.getItem(LEGACY_STORAGE_KEYS.ADMIN_ROLE) ||
    ""
  );
};

const toBoolean = (value) => {
  return value === true || value === "true" || value === 1 || value === "1";
};

const normalizePermissionObject = (permission = {}) => {
  const view = toBoolean(permission.view) || toBoolean(permission.canView);
  const add = toBoolean(permission.add) || toBoolean(permission.canAdd);
  const edit = toBoolean(permission.edit) || toBoolean(permission.canEdit);
  const deletePermission =
    toBoolean(permission.delete) || toBoolean(permission.canDelete);

  return {
    ...DEFAULT_PERMISSION,
    ...permission,

    view,
    add,
    edit,
    delete: deletePermission,

    canView: view,
    canAdd: add,
    canEdit: edit,
    canDelete: deletePermission,
  };
};

const hasPageInAccessList = (accessList = [], pageName = "") => {
  return accessList.some((item) => {
    if (typeof item === "string") {
      return normalizeText(item) === normalizeText(pageName);
    }

    return (
      normalizeText(item?.page) === normalizeText(pageName) ||
      normalizeText(item?.accessName) === normalizeText(pageName) ||
      normalizeText(item?.name) === normalizeText(pageName)
    );
  });
};

const getPermissionForPage = (permissions = {}, pageName = "") => {
  if (Array.isArray(permissions)) {
    return permissions.find(
      (item) =>
        normalizeText(item?.page) === normalizeText(pageName) ||
        normalizeText(item?.accessName) === normalizeText(pageName) ||
        normalizeText(item?.name) === normalizeText(pageName)
    );
  }

  if (permissions && typeof permissions === "object") {
    return (
      permissions[pageName] ||
      Object.entries(permissions).find(
        ([key]) => normalizeText(key) === normalizeText(pageName)
      )?.[1]
    );
  }

  return null;
};

const usePagePermission = (pageName) => {
  return useMemo(() => {
    const adminRole = getStoredRole();

    if (isSuperAdminRole(adminRole)) {
      return {
        ...FULL_PERMISSION,
        view: true,
        add: true,
        edit: true,
        delete: true,
        canView: true,
        canAdd: true,
        canEdit: true,
        canDelete: true,
      };
    }

    const permissions = getStoredPermissions();
    const accessList = getStoredAccessList();

    const matchedPermission = getPermissionForPage(permissions, pageName);

    if (matchedPermission) {
      return normalizePermissionObject(matchedPermission);
    }

    if (hasPageInAccessList(accessList, pageName)) {
      return {
        ...DEFAULT_PERMISSION,
        view: true,
        add: false,
        edit: false,
        delete: false,
        canView: true,
        canAdd: false,
        canEdit: false,
        canDelete: false,
      };
    }

    return {
      ...DEFAULT_PERMISSION,
      view: false,
      add: false,
      edit: false,
      delete: false,
      canView: false,
      canAdd: false,
      canEdit: false,
      canDelete: false,
    };
  }, [pageName]);
};

export default usePagePermission;