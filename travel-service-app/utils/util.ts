import { formatDisplayTime } from './datetime'

/** 与小程序统一：YYYY-MM-DD  HH:mm（保留给 logs 等页面） */
export const formatTime = (date: Date) => formatDisplayTime(date) || ''
