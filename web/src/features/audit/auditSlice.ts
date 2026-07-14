import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  fetchAuditLogs as fetchAuditLogsRequest,
  fetchAuditLogsByPosition as fetchAuditLogsByPositionRequest,
  getApiError,
} from "@/lib/api";
import type { AuditLog } from "@/types/audit";

export type AuditState = {
  items: AuditLog[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
};

const initialState: AuditState = {
  items: [],
  status: "idle",
  error: null,
};

export const fetchAuditLogs = createAsyncThunk(
  "audit/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchAuditLogsRequest();
    } catch (error) {
      return rejectWithValue(getApiError(error));
    }
  }
);

export const fetchAuditLogsByPosition = createAsyncThunk(
  "audit/fetchByPosition",
  async (positionId: string, { rejectWithValue }) => {
    try {
      return await fetchAuditLogsByPositionRequest(positionId);
    } catch (error) {
      return rejectWithValue(getApiError(error));
    }
  }
);

const auditSlice = createSlice({
  name: "audit",
  initialState,
  reducers: {
    clearAuditLogs: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAuditLogs.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchAuditLogs.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchAuditLogs.rejected, (state, action) => {
        state.status = "failed";
        const payload = action.payload as ReturnType<typeof getApiError> | undefined;
        state.error =
          payload?.message || action.error.message || "Failed to load audit logs";
      })
      .addCase(fetchAuditLogsByPosition.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchAuditLogsByPosition.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchAuditLogsByPosition.rejected, (state, action) => {
        state.status = "failed";
        const payload = action.payload as ReturnType<typeof getApiError> | undefined;
        state.error =
          payload?.message || action.error.message || "Failed to load audit logs";
      });
  },
});

export const { clearAuditLogs } = auditSlice.actions;
export default auditSlice.reducer;
