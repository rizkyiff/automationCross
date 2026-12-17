import { beforeEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { ApiClient } from '../../api/client.ts';

const API_BASE_URL = process.env.API_BASE_URL?.trim() || 'https://dummyjson.com';
const API_USERNAME = process.env.API_USERNAME?.trim() || 'emilys';
const API_PASSWORD = process.env.API_PASSWORD?.trim() || 'emilyspass';

const loginSuccessSchema = z.object({
    id: z.number(),
    username: z.string(),
    email: z.string().email(),
    firstName: z.string(),
    lastName: z.string(),
    accessToken: z.string().min(10),
    refreshToken: z.string().min(10),
});

const meSchema = z.object({
    id: z.number(),
    username: z.string(),
    email: z.string().email(),
});

const errorSchema = z.object({
    message: z.string().min(1),
});

describe('API - Auth Flow', () => {
    let client: ApiClient;

    beforeEach(() => {
        client = new ApiClient(API_BASE_URL);
    });

    it('API-01 POST /auth/login dengan kredensial valid mengembalikan 200 dan token sesuai schema', async () => {
        const res = await client.post('/auth/login', {
            username: API_USERNAME,
            password: API_PASSWORD,
        });

        expect(res.status).toBe(200);
        expect(res.durationMs).toBeLessThan(5000);

        const parsed = loginSuccessSchema.safeParse(res.data);
        expect(parsed.success).toBe(true);
        if (parsed.success) {
            expect(parsed.data.username).toBe(API_USERNAME);
        }
    });

    it('API-02 GET /auth/me dengan Bearer token valid mengembalikan profil user', async () => {
        const loginRes = await client.post<{ accessToken: string }>('/auth/login', {
            username: API_USERNAME,
            password: API_PASSWORD,
        });
        expect(loginRes.status).toBe(200);

        client.setToken(loginRes.data.accessToken);
        const meRes = await client.get('/auth/me');

        expect(meRes.status).toBe(200);
        const parsed = meSchema.safeParse(meRes.data);
        expect(parsed.success).toBe(true);
        if (parsed.success) {
            expect(parsed.data.username).toBe(API_USERNAME);
        }
    });

    it('API-03 POST /auth/refresh mengembalikan accessToken baru', async () => {
        const loginRes = await client.post<{ refreshToken: string }>('/auth/login', {
            username: API_USERNAME,
            password: API_PASSWORD,
        });
        expect(loginRes.status).toBe(200);

        const refreshRes = await client.post<{ accessToken: string; refreshToken: string }>('/auth/refresh', {
            refreshToken: loginRes.data.refreshToken,
            expiresInMins: 30,
        });

        expect(refreshRes.status).toBe(200);
        expect(refreshRes.data.accessToken).toBeTruthy();
        expect(refreshRes.data.refreshToken).toBeTruthy();
    });

    it('API-04 POST /auth/login dengan password salah mengembalikan 400 Invalid credentials', async () => {
        const res = await client.post('/auth/login', {
            username: API_USERNAME,
            password: 'wrong-password',
        });

        expect(res.status).toBe(400);
        const parsed = errorSchema.safeParse(res.data);
        expect(parsed.success).toBe(true);
        if (parsed.success) {
            expect(parsed.data.message).toContain('Invalid credentials');
        }
    });

    it('API-05 POST /auth/login dengan body kosong mengembalikan 400', async () => {
        const res = await client.post('/auth/login', {});

        expect(res.status).toBe(400);
        expect(errorSchema.safeParse(res.data).success).toBe(true);
    });

    it('API-06 GET /auth/me tanpa token mengembalikan 401 Unauthorized', async () => {
        const res = await client.get('/auth/me');

        expect(res.status).toBe(401);
        expect(errorSchema.safeParse(res.data).success).toBe(true);
    });

    it('API-07 GET /auth/me dengan token invalid mengembalikan error invalid token', async () => {
        client.setToken('invalid.jwt.token');
        const res = await client.get('/auth/me');

        // DummyJSON mengembalikan 500 {"message":"invalid token"} untuk JWT tidak valid
        expect(res.status).toBe(500);
        const parsed = errorSchema.safeParse(res.data);
        expect(parsed.success).toBe(true);
        if (parsed.success) {
            expect(parsed.data.message).toContain('invalid token');
        }
    });
});
