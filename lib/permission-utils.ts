export function canManageMedication(role?: string) {
  return role === "owner" || role === "manager" || role === "coordinator";
}

export function canActionMedication(role?: string) {
  return (
    role === "owner" ||
    role === "manager" ||
    role === "coordinator" ||
    role === "supervisor"
  );
}

export function canDeleteMedication(role?: string) {
  return role === "owner" || role === "manager";
}

export function canManageClients(role?: string) {
  return role === "owner" || role === "manager" || role === "coordinator";
}
