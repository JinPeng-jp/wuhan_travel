package com.travel.service.service.impl;

import com.travel.service.entity.Activity;
import com.travel.service.mapper.ActivityMapper;
import com.travel.service.service.ActivityService;
import com.travel.service.vo.ActivityListItemVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ActivityServiceImpl implements ActivityService {

    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm");
    private static final DateTimeFormatter DATE = DateTimeFormatter.ISO_LOCAL_DATE;

    @Autowired
    private ActivityMapper activityMapper;

    @Override
    public List<ActivityListItemVO> listUpcoming(int limit) {
        int cap = Math.min(Math.max(limit, 1), 50);
        LocalDate from = LocalDate.now();
        List<Activity> rows = activityMapper.findUpcoming(from, cap);
        return rows.stream().map(a -> toListItem(a, false)).collect(Collectors.toList());
    }

    @Override
    public List<ActivityListItemVO> listBetween(LocalDate from, LocalDate to) {
        if (from == null || to == null || from.isAfter(to)) {
            return List.of();
        }
        if (from.plusMonths(6).isBefore(to)) {
            to = from.plusMonths(6);
        }
        return activityMapper.findBetweenDates(from, to).stream().map(a -> toListItem(a, false)).collect(Collectors.toList());
    }

    @Override
    public List<ActivityListItemVO> listBetweenWithBody(LocalDate from, LocalDate to) {
        if (from == null || to == null || from.isAfter(to)) {
            return List.of();
        }
        if (from.plusMonths(6).isBefore(to)) {
            to = from.plusMonths(6);
        }
        return activityMapper.findBetweenDates(from, to).stream().map(a -> toListItem(a, true)).collect(Collectors.toList());
    }

    @Override
    public ActivityListItemVO getDetail(Long id) {
        if (id == null || id <= 0) {
            return null;
        }
        Activity a = activityMapper.findById(id);
        return a == null ? null : toListItem(a, true);
    }

    private ActivityListItemVO toListItem(Activity a, boolean includeBody) {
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

        LocalDate day = a.getEventDate();
        if (day == null && a.getStartAt() != null) {
            day = a.getStartAt().toLocalDate();
        }
        vo.setEventDate(day != null ? day.format(DATE) : null);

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
