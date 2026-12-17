export interface ApiResponse<T = unknown> {
    status: number;
    headers: Headers;
    data: T;
    durationMs: number;
}

export interface RequestOptions {
    headers?: Record<string, string>;
    query?: Record<string, string | number | boolean | undefined>;
    body?: unknown;
}

export class ApiClient {
    private readonly baseUrl: string;
    private readonly defaultHeaders: Record<string, string>;
    private bearerToken?: string;

    constructor(baseUrl: string, defaultHeaders: Record<string, string> = {}) {
        this.baseUrl = baseUrl.replace(/\/+$/, '');
        this.defaultHeaders = {
            Accept: 'application/json',
            ...defaultHeaders,
        };
    }

    setToken(token?: string): void {
        this.bearerToken = token;
    }

    private buildUrl(path: string, query?: RequestOptions['query']): string {
        const normalizedPath = path.startsWith('/') ? path : `/${path}`;
        const url = new URL(`${this.baseUrl}${normalizedPath}`);
        if (query) {
            for (const [key, value] of Object.entries(query)) {
                if (value !== undefined) {
                    url.searchParams.set(key, String(value));
                }
            }
        }
        return url.toString();
    }

    async request<T = unknown>(
        method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
        path: string,
        options: RequestOptions = {},
    ): Promise<ApiResponse<T>> {
        const url = this.buildUrl(path, options.query);
        const headers: Record<string, string> = {
            ...this.defaultHeaders,
            ...options.headers,
        };

        if (this.bearerToken && !headers.Authorization) {
            headers.Authorization = `Bearer ${this.bearerToken}`;
        }

        const init: RequestInit = { method, headers };
        if (options.body !== undefined) {
            headers['Content-Type'] ??= 'application/json';
            init.body = typeof options.body === 'string' ? options.body : JSON.stringify(options.body);
        }

        const start = performance.now();
        const res = await fetch(url, init);
        const durationMs = Math.round(performance.now() - start);

        const text = await res.text();
        let data: T;
        try {
            data = (text ? JSON.parse(text) : null) as T;
        } catch {
            data = text as unknown as T;
        }

        return {
            status: res.status,
            headers: res.headers,
            data,
            durationMs,
        };
    }

    get<T = unknown>(path: string, options?: Omit<RequestOptions, 'body'>) {
        return this.request<T>('GET', path, options);
    }

    post<T = unknown>(path: string, body?: unknown, options?: Omit<RequestOptions, 'body'>) {
        return this.request<T>('POST', path, { ...options, body });
    }

    put<T = unknown>(path: string, body?: unknown, options?: Omit<RequestOptions, 'body'>) {
        return this.request<T>('PUT', path, { ...options, body });
    }

    patch<T = unknown>(path: string, body?: unknown, options?: Omit<RequestOptions, 'body'>) {
        return this.request<T>('PATCH', path, { ...options, body });
    }

    delete<T = unknown>(path: string, options?: Omit<RequestOptions, 'body'>) {
        return this.request<T>('DELETE', path, options);
    }
}
