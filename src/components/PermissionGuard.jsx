import React from "react";
import usePagePermission from "../hooks/usePagePermission";

const PermissionGuard = ({
  pageName,
  action = "view",
  children,
  fallback = null,
}) => {
  const permission = usePagePermission(pageName);

  const allowed =
    action === "view"
      ? permission.canView
      : action === "add"
        ? permission.canAdd
        : action === "edit"
          ? permission.canEdit
          : action === "delete"
            ? permission.canDelete
            : false;

  if (!allowed) return fallback;

  return children;
};

export default PermissionGuard;