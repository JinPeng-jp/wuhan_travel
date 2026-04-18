package com.travel.service.service.impl;

import com.travel.service.entity.Activity;
import com.travel.service.mapper.ActivityMapper;
import com.travel.service.service.ActivityService;
import com.travel.service.vo.ActivityListItemVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.AbstractMap;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ActivityServiceImpl implements ActivityService {

    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm");
    private static final DateTimeFormatter DATE = DateTimeFormatter.ISO_LOCAL_DATE;
    private static final String[] WEEK_ZH = {"一", "二", "三", "四", "五", "六", "日"};

    @Autowired
    private ActivityMapper activityMapper;

    @Override
    public List<ActivityListItemVO> listUpcoming(int limit) {
        int cap = Math.min(Math.max(limit, 1), 50);
        LocalDate from = LocalDate.now();
        LocalDate horizon = from.plusDays(120);
        List<Activity> all = activityMapper.findListedForCalendar();
        List<AbstractMap.SimpleEntry<LocalDate, Activity>> occ = expandOccurrences(from, horizon, all);
        occ.sort(Comparator
                .comparing(AbstractMap.SimpleEntry<LocalDate, Activity>::getKey)
                .thenComparing(e -> startLocalTime(e.getValue()))
                .thenComparing(e -> e.getValue().getId()));
        return occ.stream()
                .limit(cap)
                .map(e -> toListItem(e.getValue(), false, e.getKey()))
                .collect(Collectors.toList());
    }

    @Override
    public List<ActivityListItemVO> listBetween(LocalDate from, LocalDate to) {
        return expandToVoList(from, to, false);
    }

    @Override
    public List<ActivityListItemVO> listBetweenWithBody(LocalDate from, LocalDate to) {
        return expandToVoList(from, to, true);
    }

    private List<ActivityListItemVO> expandToVoList(LocalDate from, LocalDate to, boolean includeBody) {
        if (from == null || to == null || from.isAfter(to)) {
            return List.of();
        }
        if (from.plusMonths(6).isBefore(to)) {
            to = from.plusMonths(6);
        }
        List<Activity> all = activityMapper.findListedForCalendar();
        List<AbstractMap.SimpleEntry<LocalDate, Activity>> occ = expandOccurrences(from, to, all);
        occ.sort(Comparator
                .comparing(AbstractMap.SimpleEntry<LocalDate, Activity>::getKey)
                .thenComparing(e -> startLocalTime(e.getValue()))
                .thenComparing(e -> e.getValue().getId()));
        return occ.stream()
                .map(e -> toListItem(e.getValue(), includeBody, e.getKey()))
                .collect(Collectors.toList());
    }

    private static LocalTime startLocalTime(Activity a) {
        return a.getStartAt() != null ? a.getStartAt().toLocalTime() : LocalTime.MIN;
    }

    /**
     * 在 [from,to] 内每天判断活动是否出现：cycle_weekday（1=周一..7=周日）或旧版固定 event_date。
     */
    private static List<AbstractMap.SimpleEntry<LocalDate, Activity>> expandOccurrences(
            LocalDate from, LocalDate to, List<Activity> all) {
        List<AbstractMap.SimpleEntry<LocalDate, Activity>> out = new ArrayList<>();
        for (LocalDate d = from; !d.isAfter(to); d = d.plusDays(1)) {
            for (Activity a : all) {
                if (occursOn(a, d)) {
                    out.add(new AbstractMap.SimpleEntry<>(d, a));
                }
            }
        }
        return out;
    }

    private static boolean occursOn(Activity a, LocalDate d) {
        if (a.getCycleWeekday() != null) {
            int iso = d.getDayOfWeek().getValue();
            return iso == a.getCycleWeekday();
        }
        LocalDate fixed = a.getEventDate();
        if (fixed == null && a.getStartAt() != null) {
            fixed = a.getStartAt().toLocalDate();
        }
        return fixed != null && fixed.equals(d);
    }

    @Override
    public ActivityListItemVO getDetail(Long id) {
        if (id == null || id <= 0) {
            return null;
        }
        Activity a = activityMapper.findById(id);
        return a == null ? null : toListItem(a, true, null);
    }

    private ActivityListItemVO toListItem(Activity a, boolean includeBody) {
        return toListItem(a, includeBody, null);
    }

    private ActivityListItemVO toListItem(Activity a, boolean includeBody, LocalDate occurrenceDate) {
        ActivityListItemVO vo = new ActivityListItemVO();
        vo.setId(a.getId());
        vo.setTitle(a.getTitle());
        vo.setTag(a.getTag());
        vo.setCoverImage(a.getCoverImage());
        vo.setVenueName(a.getVenueName());
        vo.setFeeHint(a.getFeeHint());
        vo.setOrganizer(a.getOrganizer());
        vo.setTrafficTip(a.getTrafficTip());
        vo.setLatitude(a.getVenueLatitude());
        vo.setLongitude(a.getVenueLongitude());
        vo.setCycleWeekday(a.getCycleWeekday());

        if (occurrenceDate != null) {
            vo.setEventDate(occurrenceDate.format(DATE));
            vo.setRecurrenceLabel(null);
        } else if (a.getCycleWeekday() != null) {
            vo.setEventDate(null);
            vo.setRecurrenceLabel(recurrenceLabel(a.getCycleWeekday()));
        } else {
            LocalDate day = a.getEventDate();
            if (day == null && a.getStartAt() != null) {
                day = a.getStartAt().toLocalDate();
            }
            vo.setEventDate(day != null ? day.format(DATE) : null);
            vo.setRecurrenceLabel(null);
        }

        LocalDateTime s = a.getStartAt();
        LocalDateTime e = a.getEndAt();
        vo.setStartTime(s != null ? s.format(TIME) : null);
        vo.setEndTime(e != null ? e.format(TIME) : null);
        vo.setTimeRangeLabel(buildTimeRange(s, e));

        String desc = a.getDescription();
        if (desc != null) {
            String t = desc.strip();
            if (includeBody) {
                vo.setDescription(t);
            }
            vo.setSummary(t.length() > 160 ? t.substring(0, 160) + "…" : t);
        }
        return vo;
    }

    private static String recurrenceLabel(int weekday1to7) {
        if (weekday1to7 < 1 || weekday1to7 > 7) {
            return "";
        }
        return "每周" + WEEK_ZH[weekday1to7 - 1];
    }

    private static String buildTimeRange(LocalDateTime s, LocalDateTime e) {
        if (s == null && e == null) {
            return "时间待定";
        }
        if (s != null && e != null) {
            return s.format(TIME) + "–" + e.format(TIME);
        }
        if (s != null) {
            return s.format(TIME) + " 起";
        }
        return "详见说明";
    }
}
