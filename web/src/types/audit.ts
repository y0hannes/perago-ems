export type AuditLog = {
  id: string;
  eventType: string;
  entityId: string;
  entityName: string | null;
  oldParentId: string | null;
  newParentId: string | null;
  payload: Record<string, any>;
  createdAt: string;
};
