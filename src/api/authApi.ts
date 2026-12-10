import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  AuthLoginResponse,
  AuthUser,
  LoginRequest,
  RegisterRequest,
  RegisterResponse,
} from '../features/auth/types';

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://dummyjson.com',
  }),
  endpoints: builder => ({
    login: builder.mutation<AuthLoginResponse, LoginRequest>({
      query: body => ({
        url: '/auth/login',
        method: 'POST',
        body: {
          username: body.username,
          password: body.password,
          expiresInMins: body.expiresInMins ?? 60,
        },
      }),
    }),
    register: builder.mutation<RegisterResponse, RegisterRequest>({
      query: body => ({
        url: '/users/add',
        method: 'POST',
        body,
      }),
    }),
    getCurrentUser: builder.query<AuthUser, string>({
      query: token => ({
        url: '/auth/me',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation } = authApi;
