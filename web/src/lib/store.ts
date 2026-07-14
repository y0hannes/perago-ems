import { configureStore } from "@reduxjs/toolkit";

import positionsReducer from "@/features/positions/positionsSlice";
import auditReducer from "@/features/audit/auditSlice";

export const store = configureStore({
  reducer: {
    positions: positionsReducer,
    audit: auditReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
