import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ 
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3005/api/v1',
    prepareHeaders: (headers, { getState }) => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      if (token) {
        headers.set('authorization', token);
      }
      return headers;
    },
  }),
  tagTypes: ['Notes'],
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: '/user/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    register: builder.mutation({
      query: (credentials) => ({
        url: '/user/register',
        method: 'POST',
        body: credentials,
      }),
    }),
    getNotes: builder.query({
      query: () => '/notes/notes',
      providesTags: ['Notes'],
    }),
    addNote: builder.mutation({
      query: (note) => ({
        url: '/notes/notes',
        method: 'POST',
        body: note,
      }),
      invalidatesTags: ['Notes'],
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useGetNotesQuery, useAddNoteMutation } = apiSlice;
