package com.travel.service.service.admin.impl;

import com.travel.service.entity.Activity;
import com.travel.service.mapper.ActivityMapper;
import com.travel.service.mapper.PoiSpotMapper;
import com.travel.service.service.admin.AdminAuditService;
import com.travel.service.service.admin.AdminActivityService;
import com.travel.service.vo.admin.PageResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;

@Service
public class AdminActivityServiceImpl implements AdminActivityService {

    @Autowired
    private ActivityMapper activityMapper;

    @Autowired
    private PoiSpotMapper poiSpotMapper;

    @Autowired
    private AdminAuditService adminAuditService;

    @Override
    public PageResult<Activity> page(int page, int size, String keyword, Integer status, String eventDateFrom, String eventDateTo) {
        int p = Math.max(page, 1);
        int s = Math.min(Math.max(size, 1), 100);
        int offset = (p - 1) * s;
        String kw = keyword != null && !keyword.isBlank() ? keyword.trim() : null;
        long total = activityMapper.countPageAdmin(kw, status, eventDateFrom, eventDateTo);
        List<Activity> records = total == 0 ? Collections.emptyList()
                : activityMapper.selectPageAdmin(kw, status, eventDateFrom, eventDateTo, offset, s);
        PageResult<Activity> pr = new PageResult<>();
        pr.setRecords(records);
        pr.setTotal(total);
        return pr;
    }

    @Override
    public Activity getById(long id) {
        return activityMapper.findByIdForAdmin(id);
    }

    @Override
    @Transactional
    public Activity create(Activity body, long adminUserId) {
        validate(body);
        if (body.getVenuePoiId() != null && body.getVenuePoiId() > 0 && poiSpotMapper.findByIdForAdmin(body.getVenuePoiId()) == null) {
            throw new IllegalArgumentException("venuePoiId 对应的 POI 不存在");
        }
        if (body.getStatus() == null) {
            body.setStatus(1);
        }
        if (body.getSortWeight() == null) {
            body.setSortWeight(0);
        }
        activityMapper.insert(body);
        adminAuditService.log(adminUserId, "ACTIVITY_CREATE", "activity", body.getId(), "{}", null);
        return activityMapper.findByIdForAdmin(body.getId());
    }

    @Override
    @Transactional
    public Activity update(long id, Activity body, long adminUserId) {
        Activity existing = activityMapper.findByIdForAdmin(id);
        if (existing == null) {
            throw new IllegalArgumentException("活动不存在");
        }
        body.setId(id);
        validate(body);
        if (body.getVenuePoiId() != null && body.getVenuePoiId() > 0 && poiSpotMapper.findByIdForAdmin(body.getVenuePoiId()) == null) {
            throw new IllegalArgumentException("venuePoiId 对应的 POI 不存在");
        }
        if (body.getStatus() == null) {
            body.setStatus(existing.getStatus());
        }
        if (body.getSortWeight() == null) {
            body.setSortWeight(existing.getSortWeight());
        }
        activityMapper.updateById(body);
        adminAuditService.log(adminUserId, "ACTIVITY_UPDATE", "activity", id, "{}", null);
        return activityMapper.findByIdForAdmin(id);
    }

    @Override
    @Transactional
    public void updateStatus(long id, int status, long adminUserId) {
        Activity existing = activityMapper.findByIdForAdmin(id);
        if (existing == null) {
            throw new IllegalArgumentException("活动不存在");
        }
        if (status != 0 && status != 1) {
            throw new IllegalArgumentException("status 只能为 0 或 1");
        }
        existing.setStatus(status);
        activityMapper.updateById(existing);
        adminAuditService.log(adminUserId, "ACTIVITY_STATUS", "activity", id, "{\"status\":" + status + "}", null);
    }

    private static void validate(Activity a) {
        if (a.getTitle() == null || a.getTitle().isBlank()) {
            throw new IllegalArgumentException("标题不能为空");
        }
        Integer wd = a.getCycleWeekday();
        if (wd == null || wd < 1 || wd > 7) {
            throw new IllegalArgumentException("请选择举办星期（周一 至 周日）");
        }
    }
}
