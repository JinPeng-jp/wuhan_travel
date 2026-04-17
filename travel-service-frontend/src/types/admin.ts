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
  /** 公网完整地址；上传 OSS 后为 figure/banner_{id}.{jpg|png|webp} */
  imageUrl?: string
  linkType?: number | null
  linkId?: number | null
  createTime?: string | null
}

export interface Comment {
  id?: number
  userId?: number
  scenicId?: number | null
  poiId?: number | null
  strategyId?: number | null
  content?: string
  status?: number | null
  hiddenReason?: string | null
  createTime?: string | null
  nickname?: string | null
  scenicName?: string | null
  officialReply?: string | null
  officialReplyTime?: string | null
}

export interface PoiSpot {
  id?: number
  categoryId?: number
  /** 新建时传品类 code，如 HOTEL */
  categoryCode?: string
  categoryName?: string | null
  name: string
  location: string
  shortAddress?: string | null
  shortIntro?: string | null
  description?: string | null
  coverImages?: string | null
  latitude?: number | null
  longitude?: number | null
  priceAmount?: number | null
  priceLabel?: string | null
  playTime?: string | null
  ratingAvg?: number | null
  isHot?: number | null
  status?: number | null
  sortWeight?: number | null
  legacyScenicId?: number | null
  favoriteCount?: number | null
  checkinCount?: number | null
  createTime?: string | null
}

export interface PoiCategory {
  id?: number
  code: string
  name: string
  iconKey?: string | null
  iconUrl?: string | null
  mapIconUrl?: string | null
  sortOrder?: number | null
  status?: number | null
}

export interface Activity {
  id?: number
  title: string
  tag?: string | null
  coverImage?: string | null
  venueName?: string | null
  venuePoiId?: number | null
  eventDate?: string | null
  startAt?: string | null
  endAt?: string | null
  description?: string | null
  feeHint?: string | null
  organizer?: string | null
  trafficTip?: string | null
  status?: number | null
  sortWeight?: number | null
  createTime?: string | null
  venueLatitude?: number | null
  venueLongitude?: number | null
}

export interface Strategy {
  id?: number
  title: string
  summary?: string | null
  coverImage?: string | null
  authorName?: string | null
  tag?: string | null
  content?: string | null
  likeCount?: number | null
  status?: number | null
  publishedAt?: string | null
  createTime?: string | null
}

export interface HomeHotPoi {
  id?: number
  poiId: number
  slotTag?: string | null
  slotOrder?: number | null
  effectiveFrom?: string | null
  effectiveTo?: string | null
  status?: number | null
  createTime?: string | null
  poiName?: string | null
  coverImage?: string | null
}

export interface MapConfig {
  singleton?: number
  cityName: string
  centerLatitude: number
  centerLongitude: number
  defaultScale: number
  updatedAt?: string | null
}

export interface FeedbackMessage {
  id?: number
  feedbackId?: number
  sender: 'USER' | 'ADMIN'
  kind: 'COMPLAINT' | 'ADMIN_REPLY' | 'USER_UNSATISFIED'
  body: string
  createTime?: string | null
}

export interface UserFeedbackDetail {
  feedback: Feedback
  messages: FeedbackMessage[]
}

export interface Feedback {
  id?: number
  userId?: number
  content?: string
  /** 0 待处理 1 已回复待用户确认 2 已结束 */
  status?: number | null
  handlerAdminId?: number | null
  handleRemark?: string | null
  adminReply?: string | null
  adminRepliedAt?: string | null
  userSatisfied?: number | null
  userSatisfiedAt?: string | null
  userUnsatisfiedAt?: string | null
  userUnsatisfiedNote?: string | null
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
  /** 列表接口联表返回，对应 admin_user.display_name */
  adminDisplayName?: string | null
  /** 若全局序列化为 snake_case 时的字段名（兼容） */
  admin_display_name?: string | null
  action: string
  resourceType?: string | null
  resourceId?: number | null
  detailJson?: string | null
  ip?: string | null
  createTime?: string | null
}
