/** vue-router 的 RouteMeta 扩充；须单独文件并 import，避免与 env.d.ts 合并时破坏模块导出 */
import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    /** 顶栏面包屑末级标题 */
    title?: string
  }
}
