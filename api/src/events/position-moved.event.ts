export class PositionMovedEvent {
  positionId: string;
  oldParentId: string | null;
  newParentId: string | null;
  movedAt: string;
}
