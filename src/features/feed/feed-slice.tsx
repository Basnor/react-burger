import { createAction, createSlice } from "@reduxjs/toolkit";

import { IOrderFeed, IResponse } from "../../utils/types";
import { WebsocketStatus } from "../../services/middleware/socket-middleware";

export const connect = createAction<{ url: string, token?: boolean }, "FEED_CONNECT">("FEED_CONNECT");
export const disconnect = createAction("FEED_DISCONNECT");
export const wsConnecting = createAction("FEED_WS_CONNECTING");
export const wsOpen = createAction("FEED_WS_OPEN");
export const wsClose = createAction("FEED_WS_CLOSE");
export const wsMessage = createAction<IOrderFeed & IResponse, "FEED_WS_MESSAGE">("FEED_WS_MESSAGE");
export const wsError = createAction<string, "FEED_WS_ERROR">("FEED_WS_ERROR");

interface IFeedState {
  status: WebsocketStatus;
  error: string;
  hasSnapshot: boolean;
}

const initialState: IFeedState & IOrderFeed = {
  status: WebsocketStatus.OFFLINE,
  error: "",
  hasSnapshot: false,
  orders: [],
  total: 0,
  totalToday: 0,
};

export const feedSlice = createSlice({
  name: "feed",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(wsConnecting, (state) => {
        state.status = WebsocketStatus.CONNECTING;
      })
      .addCase(wsOpen, (state) => {
        state.status = WebsocketStatus.ONLINE;
      })
      .addCase(wsClose, () => initialState)
      .addCase(wsError, (state, action) => {
        state.error = action.payload;
      })
      .addCase(wsMessage, (state, action) => {
        const { success, message, orders, total, totalToday } = action.payload;
        if (!success) {
          state.error = message || "Не удалось загрузить ленту заказов";
          return;
        }

        state.error = "";
        state.hasSnapshot = true;
        state.orders = orders;
        state.total = total;
        state.totalToday = totalToday;
      });
  },
});
