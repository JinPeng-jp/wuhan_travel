import http, { unwrap } from './http'
import type { ApiResult, MapConfig } from '@/types/admin'

export function mapConfigGet() {
  return unwrap(http.get<ApiResult<MapConfig>>('/admin/map-config'))
}

export function mapConfigUpdate(body: MapConfig) {
  return unwrap(http.put<ApiResult<string>>('/admin/map-config', body))
}
