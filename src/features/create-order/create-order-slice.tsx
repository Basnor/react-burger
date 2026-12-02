import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import createApiClient from "../../utils/create-api-client";
import { ENDPOINTS } from "../../utils/contants";
import { getCookie } from "../../utils/cookie";
import { IOrder, IResponse } from "../../utils/types";
import { refreshToken } from "../refresh-token/refresh-token-slice";

export const createOrder = createAsyncThunk<IResponse & IOrder, { ingredients: string[] }, { state: { createOrder: CreateOrderState } }>(
  'createOrder',
  async (ingredients: { ingredients: string[] }, { dispatch }) => {
    try {
      return await postOrder();
    } catch (error: unknown) {
      if (error instanceof Error && error.message === "jwt expired") {
        await dispatch(refreshToken());

        return await postOrder();
      }

      throw error;
    }

    async function postOrder() {
      const token = getCookie('accessToken');
      if (!token) {
        throw new Error('Access token not found');
      }

      const fetchApi = createApiClient<IResponse & IOrder, { ingredients: string[]; }>(ENDPOINTS.ORDERS);
      const response = await fetchApi.post(ingredients, token);

      if (!response.success) {
        throw new Error(response.message || 'Не удалось оформить заказ');
      }

      return response;
    }
  },
  { condition: (_, { getState }) => !getState().createOrder.request }
);

interface CreateOrderState {
  orderDetails?: IOrder;
  request: boolean;
  error: boolean;
}

const initialState: CreateOrderState = {
  request: false,
  error: false,
};

export const createOrderSlice = createSlice({
  name: 'createOrder',
  initialState,
  reducers: {
    clearOrderDetails: (state) => {
      state.orderDetails = undefined;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => {
        state.request = true;
        state.error = false;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.request = false;
        state.orderDetails = action.payload;
      })
      .addCase(createOrder.rejected, (state, action) => {
        console.log(action.error.message);

        state.request = false;
        state.error = true;
      });
  },
});

export const { 
  clearOrderDetails 
} = createOrderSlice.actions;
