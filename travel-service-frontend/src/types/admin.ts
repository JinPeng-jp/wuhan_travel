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
  /** 管理端列表：景点名 / POI 名 / 攻略标题（COALESCE） */
  scenicName?: string | null
  poiCategoryCode?: string | null
  poiCategoryName?: string | null
  officialReply?: string | null
  officialReplyTime?: string | null
}

export interface PoiSpot {
  id?: number
  categoryId?: number
  /** 兼容旧字段；新建/保存以 tagCodes 为准 */
  categoryCode?: string
  categoryName?: string | null
  /** 玩转武汉多标签（与小程序筛选用 code 一致） */
  tagCodes?: string[]
  /** 管理端列表逗号拼接 */
  tagsJoined?: string | null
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
  /** 1=周一 … 7=周日 */
  cycleWeekday?: number | null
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
  /** 玩转武汉分类（景点/美食等） */
  categoryName?: string | null
}

/** 管理端：特色景点热度统计（与 scenic_spot / user_page_view 等联表） */
export interface ScenicStatRow {
  scenicId: number
  name: string
  shortAddress?: string | null
  coverImages?: string | null
  status?: number | null
  poiId?: number | null
  detailViews: number
  favoriteCount: number
  checkinCount: number
  commentCount: number
}

/** 全站 + 景点维度汇总（今日 / 近7日 / 累计） */
export interface ScenicStatsSummary {
  allDetailViewsTotal?: number | null
  allDetailViewsToday?: number | null
  allDetailViewsLast7?: number | null
  scenicDetailViewsTotal?: number | null
  scenicDetailViewsToday?: number | null
  scenicDetailViewsLast7?: number | null
  /** 玩转武汉 POI 收藏 + 攻略点赞 */
  favLikeTotal?: number | null
  favLikeToday?: number | null
  favLikeLast7?: number | null
  /** 玩转武汉 POI 打卡 */
  poiCheckinTotal?: number | null
  poiCheckinToday?: number | null
  poiCheckinLast7?: number | null
  /** 地点评论 + 攻略评论（status=1） */
  appCommentTotal?: number | null
  appCommentToday?: number | null
  appCommentLast7?: number | null
  favoriteTotal?: number | null
  favoriteToday?: number | null
  favoriteLast7?: number | null
  checkinTotal?: number | null
  checkinToday?: number | null
  checkinLast7?: number | null
  commentTotal?: number | null
  commentToday?: number | null
  commentLast7?: number | null
}

export interface StatPageViewRow {
  id?: number
  userId?: number | null
  userNickname?: string | null
  targetType?: string | null
  targetId?: number | null
  targetTitle?: string | null
  /** 活动日历 / 精选攻略 / 玩转武汉·分类 / 反馈与投诉 */
  contentTypeLabel?: string | null
  createTime?: string | null
}

export interface StatFavLikeRow {
  id?: number
  kind?: string | null
  userId?: number | null
  userNickname?: string | null
  targetTitle?: string | null
  refId?: number | null
  createTime?: string | null
}

export interface StatPoiCheckinRow {
  id?: number
  userId?: number | null
  userNickname?: string | null
  poiId?: number | null
  targetTitle?: string | null
  /** 玩转武汉·分类名 */
  contentTypeLabel?: string | null
  createTime?: string | null
}

export interface StatAppCommentRow {
  id?: number
  userId?: number | null
  userNickname?: string | null
  kind?: string | null
  targetTitle?: string | null
  contentPreview?: string | null
  /** 精选攻略 或 玩转武汉·分类名 */
  contentTypeLabel?: string | null
  createTime?: string | null
}

export interface ScenicTrendPoint {
  day: string
  /** 全站详情页浏览（user_page_view 按日计数，与后端字段名 scenicViews 一致） */
  scenicViews?: number | null
  favorites?: number | null
  checkins?: number | null
  comments?: number | null
}

/** 按详情浏览量排序的单条内容（玩转武汉 / 活动 / 攻略） */
export interface ContentViewRankItem {
  refId?: number | null
  /** 玩转武汉合并榜：POI / SCENIC */
  refKind?: string | null
  title?: string | null
  coverImage?: string | null
  viewCount?: number | null
}

export interface ScenicHeatDashboard {
  summary: ScenicStatsSummary
  trendLast7Days: ScenicTrendPoint[]
  rankWuhanPoiByViews: ContentViewRankItem[]
  rankActivityByViews: ContentViewRankItem[]
  rankStrategyByViews: ContentViewRankItem[]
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
  scenicId?: number | null
  poiId?: number | null
  scenicName?: string | null
  location?: string | null
  poiCategoryCode?: string | null
  poiCategoryName?: string | null
  createTime?: string | null
}

/** 用户打卡记录 */
export interface Checkin {
  id?: number
  userId?: number
  scenicId?: number | null
  poiId?: number | null
  scenicName?: string | null
  location?: string | null
  poiCategoryCode?: string | null
  poiCategoryName?: string | null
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
