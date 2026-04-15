export interface ApiResult<T> {
  code: number
  message: string
  data: T
}

export interface AdminProfile {
  id: number
  username: string
  displayName: string | null
}

export interface AdminLoginData {
  accessToken: string
  expiresIn: number
  admin: AdminProfile
}

export interface ScenicSpot {
  id?: number
  name: string
  location: string
  shortAddress?: string | null
  playTime?: string | null
  description?: string | null
  shortIntro?: string | null
  coverImages?: string | null
  isHot?: number | null
  status?: number | null
  sortWeight?: number | null
  updatedAt?: string | null
  updatedBy?: number | null
  createTime?: string | null
  /** 管理端列表：收藏人数 */
  favoriteCount?: number | null
  /** 管理端列表：打卡记录条数 */
  checkinCount?: number | null
}

/** 管理端：某景点下收藏/打卡用户一行 */
export interface ScenicActionUser {
  userId: number
  nickname: string | null
  openidMasked: string
  createTime?: string | null
}

export interface PageResult<T> {
  records: T[]
  total: number
}

export interface Banner {
  id?: number
  imageUrl: string
  linkType?: number | null
  linkId?: number | null
  createTime?: string | null
}

export interface Comment {
  id?: number
  userId?: number
  scenicId?: number
  content?: string
  status?: number | null
  hiddenReason?: string | null
  createTime?: string | null
  nickname?: string | null
  scenicName?: string | null
  officialReply?: string | null
  officialReplyTime?: string | null
}

export interface Feedback {
  id?: number
  userId?: number
  content?: string
  status?: number | null
  handlerAdminId?: number | null
  handleRemark?: string | null
  handledAt?: string | null
  createTime?: string | null
  userNickname?: string | null
}

/** 用户收藏（列表含景点名称等） */
export interface Favorite {
  id?: number
  userId?: number
  scenicId?: number
  scenicName?: string | null
  location?: string | null
  createTime?: string | null
}

/** 用户打卡记录 */
export interface Checkin {
  id?: number
  userId?: number
  scenicId?: number
  scenicName?: string | null
  location?: string | null
  createTime?: string | null
}

export interface AdminUserRow {
  id: number
  openidMasked: string
  nickname: string | null
  avatar: string | null
  status: number
  createTime?: string | null
}

export interface AdminUserStats {
  favoriteCount: number
  commentCount: number
  checkinCount: number
  feedbackCount: number
}

export interface AdminUserDetail {
  id: number
  openidMasked: string
  nickname: string | null
  avatar: string | null
  status: number
  banReason?: string | null
  banUntil?: string | null
  createTime?: string | null
  stats: AdminUserStats
}

export interface AdminAuditLog {
  id: number
  adminUserId: number
  action: string
  resourceType?: string | null
  resourceId?: number | null
  detailJson?: string | null
  ip?: string | null
  createTime?: string | null
}
