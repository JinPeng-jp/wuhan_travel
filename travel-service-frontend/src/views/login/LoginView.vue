<template>
  <div class="login-page">
    <div class="bg-mesh" aria-hidden="true" />
    <div class="bg-orb bg-orb--a" aria-hidden="true" />
    <div class="bg-orb bg-orb--b" aria-hidden="true" />
    <div class="bg-orb bg-orb--c" aria-hidden="true" />

    <div class="login-shell">
      <aside class="brand-side">
        <div class="brand-badge">旅</div>
        <h1 class="brand-title">文旅运营</h1>
        <p class="brand-line">管理后台</p>
        <p class="brand-desc">景点 · 内容 · 用户与反馈的统一管理入口</p>
      </aside>

      <div class="card-side">
        <div class="login-card">
          <header class="card-head">
            <p class="card-kicker">欢迎回来</p>
            <h2 class="card-title">登录账号</h2>
            <p class="card-sub">请使用管理员账号登录以继续操作</p>
          </header>

          <el-form
            ref="formRef"
            class="login-form"
            :model="form"
            :rules="rules"
            label-position="top"
            size="large"
            require-asterisk-position="right"
            @submit.prevent
          >
            <el-form-item label="账号" prop="username">
              <el-input v-model="form.username" placeholder="用户名" clearable autocomplete="username" :prefix-icon="User" />
            </el-form-item>
            <el-form-item label="密码" prop="password">
              <el-input
                v-model="form.password"
                type="password"
                placeholder="密码"
                show-password
                autocomplete="current-password"
                :prefix-icon="Lock"
                @keyup.enter="onSubmit"
              />
            </el-form-item>
            <el-form-item class="btn-row">
              <el-button type="primary" class="submit-btn" :loading="loading" @click="onSubmit"> 登录 </el-button>
            </el-form-item>
          </el-form>

          <p class="hint">
            默认账号由后端 <code>admin.bootstrap</code> 配置；本地可在
            <code>application-local.yml</code> 中覆盖密码。
          </p>
        </div>
        <p class="foot-note">仅供授权人员使用</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { User, Lock } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const formRef = ref<FormInstance>()
const loading = ref(false)
const form = reactive({
  username: 'admin',
  password: 'admin123',
})

const rules: FormRules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

async function onSubmit() {
  await formRef.value?.validate().catch(() => Promise.reject())
  loading.value = true
  try {
    await auth.login(form.username, form.password)
    const redirect = (route.query.redirect as string) || '/home'
    await router.replace(redirect)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  position: relative;
  min-height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px 32px;
  overflow: hidden;
  background: #0b1220;
}

.bg-mesh {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 120% 80% at 20% 0%, rgba(56, 189, 248, 0.18), transparent 55%),
    radial-gradient(ellipse 100% 70% at 100% 30%, rgba(99, 102, 241, 0.2), transparent 50%),
    radial-gradient(ellipse 80% 60% at 50% 100%, rgba(20, 184, 166, 0.12), transparent 45%),
    linear-gradient(165deg, #0f172a 0%, #0b1220 45%, #111827 100%);
  pointer-events: none;
}

.bg-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(64px);
  opacity: 0.55;
  pointer-events: none;
}

.bg-orb--a {
  width: 320px;
  height: 320px;
  top: -80px;
  right: 10%;
  background: #38bdf8;
}

.bg-orb--b {
  width: 280px;
  height: 280px;
  bottom: -40px;
  left: 5%;
  background: #6366f1;
}

.bg-orb--c {
  width: 200px;
  height: 200px;
  top: 40%;
  left: 35%;
  background: #14b8a6;
  opacity: 0.25;
}

.login-shell {
  position: relative;
  z-index: 1;
  display: flex;
  max-width: 960px;
  width: 100%;
  align-items: stretch;
  gap: 0;
  border-radius: 20px;
  overflow: hidden;
  box-shadow:
    0 24px 80px rgba(0, 0, 0, 0.45),
    0 0 0 1px rgba(255, 255, 255, 0.06) inset;
}

.brand-side {
  flex: 1;
  min-width: 0;
  padding: 44px 40px 48px;
  background: linear-gradient(145deg, rgba(15, 23, 42, 0.92) 0%, rgba(30, 41, 59, 0.88) 100%);
  border-right: 1px solid rgba(148, 163, 184, 0.12);
  color: #e2e8f0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.brand-badge {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  font-weight: 800;
  color: #fff;
  letter-spacing: 0.02em;
  background: linear-gradient(135deg, #38bdf8, #2563eb);
  box-shadow: 0 12px 32px rgba(37, 99, 235, 0.45);
  margin-bottom: 22px;
}

.brand-title {
  margin: 0;
  font-size: 28px;
  font-weight: 800;
  letter-spacing: 0.12em;
  line-height: 1.2;
}

.brand-line {
  margin: 6px 0 0;
  font-size: 15px;
  font-weight: 500;
  color: #94a3b8;
  letter-spacing: 0.35em;
}

.brand-desc {
  margin: 20px 0 0;
  max-width: 280px;
  font-size: 13px;
  line-height: 1.65;
  color: #cbd5e1;
}

.card-side {
  flex: 1;
  min-width: 0;
  padding: 40px 40px 28px;
  background: rgba(255, 255, 255, 0.78);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
}

.login-card {
  max-width: 360px;
  margin: 0 auto;
}

.card-head {
  margin-bottom: 26px;
}

.card-kicker {
  margin: 0 0 6px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #64748b;
}

.card-title {
  margin: 0 0 8px;
  font-size: 22px;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: 0.02em;
}

.card-sub {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: #64748b;
}

.login-form :deep(.el-form-item__label) {
  font-weight: 600;
  color: #334155;
}

.login-form :deep(.el-input__wrapper) {
  border-radius: 10px;
  box-shadow: 0 0 0 1px #e2e8f0 inset;
  transition: box-shadow 0.2s;
}

.login-form :deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #cbd5e1 inset;
}

.login-form :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #3b82f6 inset, 0 0 0 3px rgba(59, 130, 246, 0.15);
}

.btn-row {
  margin-bottom: 0;
  margin-top: 8px;
}

.btn-row :deep(.el-form-item__content) {
  line-height: normal;
}

.submit-btn {
  width: 100%;
  height: 46px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.12em;
  border-radius: 10px;
  margin-top: 4px;
}

.hint {
  margin: 22px 0 0;
  font-size: 12px;
  line-height: 1.55;
  color: #94a3b8;
  text-align: center;
}

.hint code {
  font-size: 11px;
  padding: 1px 5px;
  border-radius: 4px;
  background: #f1f5f9;
  color: #475569;
}

.foot-note {
  margin: 18px 0 0;
  text-align: center;
  font-size: 11px;
  color: rgba(100, 116, 139, 0.85);
  letter-spacing: 0.08em;
}

@media (max-width: 768px) {
  .login-shell {
    flex-direction: column;
    max-width: 420px;
  }

  .brand-side {
    padding: 28px 28px 20px;
    border-right: none;
    border-bottom: 1px solid rgba(148, 163, 184, 0.12);
    text-align: center;
    align-items: center;
  }

  .brand-badge {
    margin-bottom: 14px;
  }

  .brand-desc {
    max-width: none;
    margin-top: 12px;
  }

  .card-side {
    padding: 28px 24px 24px;
  }
}
</style>
