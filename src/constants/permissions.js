export const SUPER_ADMIN_ROLE = "Super Admin";

export const DEFAULT_PERMISSION = {
  view: true,
  add: false,
  edit: false,
  delete: false,
};

export const FULL_PERMISSION = {
  view: true,
  add: true,
  edit: true,
  delete: true,
  canView: true,
  canAdd: true,
  canEdit: true,
  canDelete: true,
};

export const COMMUNICATION_ACCESS_NAMES = {
  CALL_SETTINGS: "Call Settings",
  SMS_SETTINGS: "SMS Settings",
  WHATSAPP_SETTINGS: "WhatsApp Settings",
  EMAIL_SETTINGS: "Email Settings",
};

export const normalizeText = (value) =>
  String(value || "").trim().toLowerCase();

export const isSuperAdminRole = (role) => {
  return normalizeText(role) === normalizeText(SUPER_ADMIN_ROLE);
};