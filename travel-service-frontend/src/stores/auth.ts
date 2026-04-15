import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as adminAuth from '@/api/adminAuth'
import { getToken, setToken } from '@/api/http'
import type { AdminProfile } from '@/types/admin'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(getToken())
  const profile = ref<AdminProfile | null>(null)

  const isLoggedIn = computed(() => !!token.value)

  async function login(username: string, password: string) {
    const data = await adminAuth.login(username, password)
    token.value = data.accessToken
    setToken(data.accessToken)
    profile.value = data.admin
  }

  function logout() {
    token.value = null
    profile.value = null
    setToken(null)
  }

  async function restoreProfile() {
    if (!token.value) return
    try {
      profile.value = await adminAuth.fetchMe()
    } catch {
      logout()
    }
  }

  return { token, profile, isLoggedIn, login, logout, restoreProfile }
})
