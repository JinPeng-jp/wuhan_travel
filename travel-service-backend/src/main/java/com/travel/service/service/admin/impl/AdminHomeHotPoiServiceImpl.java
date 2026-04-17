package com.travel.service.service.admin.impl;

import com.travel.service.entity.HomeHotPoi;
import com.travel.service.mapper.HomeHotPoiMapper;
import com.travel.service.mapper.PoiSpotMapper;
import com.travel.service.service.admin.AdminAuditService;
import com.travel.service.service.admin.AdminHomeHotPoiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminHomeHotPoiServiceImpl implements AdminHomeHotPoiService {

    @Autowired
    private HomeHotPoiMapper homeHotPoiMapper;

    @Autowired
    private PoiSpotMapper poiSpotMapper;

    @Autowired
    private AdminAuditService adminAuditService;

    @Override
    public List<HomeHotPoi> list() {
        return homeHotPoiMapper.selectAllOrdered();
    }

    @Override
    @Transactional
    public HomeHotPoi create(HomeHotPoi body, long adminUserId) {
        if (body.getPoiId() == null || body.getPoiId() <= 0) {
            throw new IllegalArgumentException("poiId 必填");
        }
        if (poiSpotMapper.findByIdForAdmin(body.getPoiId()) == null) {
            throw new IllegalArgumentException("POI 不存在");
        }
        if (poiSpotMapper.findByIdForAdmin(body.getPoiId()).getStatus() != 1) {
            throw new IllegalArgumentException("仅允许上架中的 POI 进入首页热门");
        }
        if (homeHotPoiMapper.countByPoiId(body.getPoiId()) > 0) {
            throw new IllegalArgumentException("该 POI 已在热门槽位中");
        }
        if (body.getSlotOrder() == null) {
            body.setSlotOrder(0);
        }
        if (body.getStatus() == null) {
            body.setStatus(1);
        }
        homeHotPoiMapper.insert(body);
        adminAuditService.log(adminUserId, "HOME_HOT_CREATE", "home_hot_poi", body.getId(), "{}", null);
        return homeHotPoiMapper.findById(body.getId());
    }

    @Override
    @Transactional
    public HomeHotPoi update(long id, HomeHotPoi body, long adminUserId) {
        HomeHotPoi existing = homeHotPoiMapper.findById(id);
        if (existing == null) {
            throw new IllegalArgumentException("槽位不存在");
        }
        body.setId(id);
        if (body.getPoiId() != null && !body.getPoiId().equals(existing.getPoiId())) {
            if (poiSpotMapper.findByIdForAdmin(body.getPoiId()) == null) {
                throw new IllegalArgumentException("POI 不存在");
            }
            if (poiSpotMapper.findByIdForAdmin(body.getPoiId()).getStatus() != 1) {
                throw new IllegalArgumentException("仅允许上架中的 POI");
            }
            if (homeHotPoiMapper.countByPoiIdExcept(body.getPoiId(), id) > 0) {
                throw new IllegalArgumentException("该 POI 已在其他热门槽位中");
            }
        } else {
            body.setPoiId(existing.getPoiId());
        }
        if (body.getSlotOrder() == null) {
            body.setSlotOrder(existing.getSlotOrder());
        }
        if (body.getStatus() == null) {
            body.setStatus(existing.getStatus());
        }
        if (body.getSlotTag() == null) {
            body.setSlotTag(existing.getSlotTag());
        }
        body.setEffectiveFrom(body.getEffectiveFrom() != null ? body.getEffectiveFrom() : existing.getEffectiveFrom());
        body.setEffectiveTo(body.getEffectiveTo() != null ? body.getEffectiveTo() : existing.getEffectiveTo());
        homeHotPoiMapper.updateById(body);
        adminAuditService.log(adminUserId, "HOME_HOT_UPDATE", "home_hot_poi", id, "{}", null);
        return homeHotPoiMapper.findById(id);
    }

    @Override
    @Transactional
    public void updateStatus(long id, int status, long adminUserId) {
        HomeHotPoi existing = homeHotPoiMapper.findById(id);
        if (existing == null) {
            throw new IllegalArgumentException("槽位不存在");
        }
        if (status != 0 && status != 1) {
            throw new IllegalArgumentException("status 只能为 0 或 1");
        }
        existing.setStatus(status);
        homeHotPoiMapper.updateById(existing);
        adminAuditService.log(adminUserId, "HOME_HOT_STATUS", "home_hot_poi", id, "{\"status\":" + status + "}", null);
    }

    @Override
    @Transactional
    public void delete(long id, long adminUserId) {
        if (homeHotPoiMapper.findById(id) == null) {
            throw new IllegalArgumentException("槽位不存在");
        }
        homeHotPoiMapper.deleteById(id);
        adminAuditService.log(adminUserId, "HOME_HOT_DELETE", "home_hot_poi", id, "{}", null);
    }

    @Override
    @Transactional
    public void reorder(List<Long> orderedIds, long adminUserId) {
        if (orderedIds == null || orderedIds.isEmpty()) {
            throw new IllegalArgumentException("orderedIds 不能为空");
        }
        int order = 0;
        for (Long hid : orderedIds) {
            if (hid == null || hid <= 0) {
                continue;
            }
            if (homeHotPoiMapper.findById(hid) == null) {
                throw new IllegalArgumentException("槽位不存在: " + hid);
            }
            homeHotPoiMapper.updateSlotOrder(hid, order);
            order += 10;
        }
        adminAuditService.log(adminUserId, "HOME_HOT_REORDER", "home_hot_poi", null, "{}", null);
    }
}
