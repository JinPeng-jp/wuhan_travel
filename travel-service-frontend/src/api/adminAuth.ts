import http, { unwrap } from './http'
import type { AdminLoginData, AdminProfile, ApiResult } from '@/types/admin'

export function login(username: string, password: string) {
  return unwrap(
    http.post<ApiResult<AdminLoginData>>('/admin/auth/login', {
      username,
      password,
    }),
  )
}

export function fetchMe() {
  return unwrap(http.get<ApiResult<AdminProfile>>('/admin/me'))
}
