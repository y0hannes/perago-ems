"use client";

import {
  Alert,
  Badge,
  Card,
  Group,
  Skeleton,
  Stack,
  Text,
  ThemeIcon,
  Timeline,
  Title,
  ActionIcon,
} from "@mantine/core";
import {
  IconArrowsLeftRight,
  IconCirclePlus,
  IconPencil,
  IconTrash,
  IconHistory,
  IconRefresh,
} from "@tabler/icons-react";
import { useEffect } from "react";
import type { AuditLog } from "@/types/audit";

function getEventIcon(eventType: string) {
  switch (eventType) {
    case "position.created":
      return <IconCirclePlus size={18} />;
    case "position.updated":
      return <IconPencil size={18} />;
    case "position.deleted":
      return <IconTrash size={18} />;
    case "position.moved":
      return <IconArrowsLeftRight size={18} />;
    default:
      return <IconHistory size={18} />;
  }
}

function getEventColor(eventType: string) {
  switch (eventType) {
    case "position.created":
      return "teal";
    case "position.updated":
      return "blue";
    case "position.deleted":
      return "red";
    case "position.moved":
      return "orange";
    default:
      return "gray";
  }
}

function getEventLabel(eventType: string) {
  switch (eventType) {
    case "position.created":
      return "Created";
    case "position.updated":
      return "Updated";
    case "position.deleted":
      return "Deleted";
    case "position.moved":
      return "Moved";
    default:
      return "Event";
  }
}

function formatEventDetails(log: AuditLog): string {
  switch (log.eventType) {
    case "position.created":
      return `Position "${log.entityName}" created`;
    case "position.updated":
      return `Position renamed`;
    case "position.deleted":
      return `Position "${log.entityName || log.entityId}" deleted`;
    case "position.moved":
      return `Position moved in hierarchy`;
    default:
      return `Event on ${log.entityId}`;
  }
}

function formatTimestamp(timestamp: string): string {
  try {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "Unknown time";
  }
}

type AuditLogPanelProps = {
  logs: AuditLog[];
  loading?: boolean;
  error?: string | null;
  onRefresh?: () => void;
  maxItems?: number;
};

export default function AuditLogPanel({
  logs,
  loading = false,
  error = null,
  onRefresh,
  maxItems = 10,
}: AuditLogPanelProps) {
  const displayLogs = logs.slice(0, maxItems);

  return (
    <Card className="audit-panel self-start" radius="xl" padding="lg">
      <Stack gap="md">
        <Group justify="space-between" align="center">
          <Group gap="sm">
            <ThemeIcon size="md" radius="md" variant="light" color="violet">
              <IconHistory size={18} />
            </ThemeIcon>
            <div>
              <Text fw={700} size="sm">
                Audit History
              </Text>
              <Text size="xs" c="dimmed">
                Recent position changes
              </Text>
            </div>
          </Group>
          {onRefresh && (
            <ActionIcon
              variant="light"
              color="violet"
              size="sm"
              onClick={onRefresh}
              loading={loading}
              aria-label="Refresh audit logs"
            >
              <IconRefresh size={16} />
            </ActionIcon>
          )}
        </Group>

        {loading && logs.length === 0 ? (
          <Stack gap="sm">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} height={60} radius="md" />
            ))}
          </Stack>
        ) : null}

        {error ? (
          <Alert color="red" radius="md" variant="light">
            {error}
          </Alert>
        ) : null}

        {!loading && !error && logs.length === 0 ? (
          <div className="text-center py-8">
            <Text size="sm" c="dimmed">
              No audit logs yet
            </Text>
            <Text size="xs" c="dimmed" mt={4}>
              Events will appear here as positions are modified
            </Text>
          </div>
        ) : null}

        {displayLogs.length > 0 ? (
          <Timeline
            active={displayLogs.length}
            bulletSize={28}
            lineWidth={2}
            color="violet"
          >
            {displayLogs.map((log) => (
              <Timeline.Item
                key={log.id}
                bullet={getEventIcon(log.eventType)}
                title={
                  <Group gap="xs" wrap="nowrap">
                    <Badge
                      size="sm"
                      variant="light"
                      color={getEventColor(log.eventType)}
                      radius="sm"
                    >
                      {getEventLabel(log.eventType)}
                    </Badge>
                    <Text size="xs" c="dimmed">
                      {formatTimestamp(log.createdAt)}
                    </Text>
                  </Group>
                }
              >
                <Text size="sm" mt={4}>
                  {formatEventDetails(log)}
                </Text>
                {log.eventType === "position.moved" && (
                  <Text size="xs" c="dimmed" mt={4}>
                    {log.oldParentId
                      ? `From parent: ${log.oldParentId.slice(0, 8)}`
                      : "From root"}{" "}
                    →{" "}
                    {log.newParentId
                      ? `To parent: ${log.newParentId.slice(0, 8)}`
                      : "To root"}
                  </Text>
                )}
                {log.eventType === "position.updated" &&
                  log.payload &&
                  "oldName" in log.payload &&
                  "newName" in log.payload && (
                    <Text size="xs" c="dimmed" mt={4}>
                      "{log.payload.oldName}" → "{log.payload.newName}"
                    </Text>
                  )}
              </Timeline.Item>
            ))}
          </Timeline>
        ) : null}

        {logs.length > maxItems && (
          <Text size="xs" c="dimmed" ta="center">
            Showing {maxItems} of {logs.length} total events
          </Text>
        )}
      </Stack>
    </Card>
  );
}
