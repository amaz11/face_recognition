import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { getTokenFromLocalStorage } from '../../utils/getToken';

// Set VITE_API_ORIGIN (no trailing slash) to use another server, e.g. a local one.
export const API_ORIGIN: string =
    import.meta.env.VITE_API_ORIGIN || 'https://facerecognitionbe-production.up.railway.app';

const baseQueryWithMeta = fetchBaseQuery({
    baseUrl: `${API_ORIGIN}/v1/`,
    prepareHeaders: (headers) => {
        const token = getTokenFromLocalStorage();
        if (token) {
            headers.set('Authorization', `Bearer ${token}`);
        }
        headers.set("ngrok-skip-browser-warning", "true", );
        return headers;
    },
});

const baseQuery = async (args: any, api: any, extraOptions: any) => {
    const result: any = await baseQueryWithMeta(args, api, extraOptions);
    if (result.error) {
        return {
            ...result,
            meta: result.error.meta,
        };
    }
    return {
        ...result,
        meta: result.meta,
    };
};


const baseapi = createApi({
    reducerPath: 'facerecognitionapp',
    baseQuery: baseQuery,
    endpoints: (_builder) => ({}),
})

export default baseapi