import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  getCurrentUser,
  getMyProfile,
  login,
  register,
  updateMyProfile,
} from './auth.js'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('authentication API client', () => {
  it('sends login credentials to the API', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ token: 'jwt-token', user: { id: 7 } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await expect(login({ email: 'member@example.com', password: 'secret1' }))
      .resolves.toEqual({ token: 'jwt-token', user: { id: 7 } })

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/auth/login',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ email: 'member@example.com', password: 'secret1' }),
      }),
    )
  })

  it('uses the configured production API origin for authentication requests', async () => {
    vi.stubEnv('VITE_API_URL', 'https://communityhub-api.onrender.com/')
    vi.resetModules()
    const { login: productionLogin } = await import('./auth.js')
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ token: 'jwt-token' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await productionLogin({ email: 'member@example.com', password: 'secret1' })

    expect(fetchMock).toHaveBeenCalledWith(
      'https://communityhub-api.onrender.com/api/auth/login',
      expect.objectContaining({ method: 'POST' }),
    )
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('sends registration details to the API', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ token: 'jwt-token', user: { id: 7 } }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await register({ username: 'member', email: 'member@example.com', password: 'secret1' })

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/auth/register',
      expect.objectContaining({ method: 'POST' }),
    )
  })

  it('attaches a bearer token when requesting the current user', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: 7, username: 'member' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await getCurrentUser('jwt-token')

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/auth/me',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer jwt-token' }),
      }),
    )
  })

  it('loads the signed-in member profile with the bearer token', async () => {
    const profile = { id: 7, name: 'Member', username: 'member' }
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(profile), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await expect(getMyProfile('jwt-token')).resolves.toEqual(profile)
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/users/me',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer jwt-token' }),
      }),
    )
  })

  it('updates only the supplied profile fields', async () => {
    const changes = { name: 'Updated Member', username: 'updated' }
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ user: { id: 7, ...changes } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await updateMyProfile('jwt-token', changes)

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/users/me',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify(changes),
        headers: expect.objectContaining({ Authorization: 'Bearer jwt-token' }),
      }),
    )
  })

  it('returns the API error message for failed requests', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: 'Invalid credentials' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      }),
    ))

    await expect(login({ email: 'member@example.com', password: 'wrong1' }))
      .rejects.toMatchObject({ message: 'Invalid credentials', status: 401 })
  })
})
