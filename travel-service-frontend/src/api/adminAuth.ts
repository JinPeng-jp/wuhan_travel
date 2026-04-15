import http, { unwrap } from './http'
import type { AdminLoginData, AdminProfile } from './types'

export function login(username: string, password: string) {
  return unwrap(
    http.post<import('./types').ApiResult<AdminLoginData>>('/admin/auth/login', {
      username,
      password,
    }),
  )
}

export function fetchMe() {
  return unwrap(http.get<import('./types').ApiResult<AdminProfile>>('/admin/me'))
}
