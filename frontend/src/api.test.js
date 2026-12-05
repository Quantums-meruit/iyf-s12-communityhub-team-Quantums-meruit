import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe('shared API client', () => {
  it('normalizes a configured API URL with an optional /api suffix', async () => {
    vi.stubEnv('VITE_API_URL', 'https://communityhub-api.onrender.com/api/')
    vi.resetModules()

    const { API_URL } = await import('./api.js')

    expect(API_URL).toBe('https://communityhub-api.onrender.com')
  })

  it('sends authenticated requests to the normalized API origin', async () => {
    vi.stubEnv('VITE_API_URL', 'https://communityhub-api.onrender.com/api/')
    vi.stubGlobal('localStorage', {
      getItem: vi.fn().mockReturnValue('jwt-token'),
    })
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ posts: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)
    vi.resetModules()

    const { apiRequest } = await import('./api.js')
    await apiRequest('/api/posts')

    expect(fetchMock).toHaveBeenCalledWith(
      'https://communityhub-api.onrender.com/api/posts',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer jwt-token',
        }),
      }),
    )
  })
})
