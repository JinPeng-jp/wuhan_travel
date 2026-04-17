package com.travel.service.service.admin.impl;

import com.travel.service.entity.MapConfig;
import com.travel.service.mapper.MapConfigMapper;
import com.travel.service.service.admin.AdminAuditService;
import com.travel.service.service.admin.AdminMapConfigService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminMapConfigServiceImpl implements AdminMapConfigService {

    @Autowired
    private MapConfigMapper mapConfigMapper;

    @Autowired
    private AdminAuditService adminAuditService;

    @Override
    public MapConfig get() {
        return mapConfigMapper.selectSingleton();
    }

    @Override
    @Transactional
    public void update(MapConfig body, long adminUserId) {
        MapConfig existing = mapConfigMapper.selectSingleton();
        if (existing == null) {
            throw new IllegalArgumentException("地图配置不存在");
        }
        if (body.getCityName() == null || body.getCityName().isBlank()) {
            throw new IllegalArgumentException("城市名不能为空");
        }
        if (body.getCenterLatitude() == null || body.getCenterLongitude() == null) {
            throw new IllegalArgumentException("中心坐标不能为空");
        }
        if (body.getDefaultScale() == null || body.getDefaultScale() < 3 || body.getDefaultScale() > 20) {
            throw new IllegalArgumentException("defaultScale 需在 3～20 之间");
        }
        body.setSingleton(1);
        mapConfigMapper.updateSingleton(body);
        adminAuditService.log(adminUserId, "MAP_CONFIG_UPDATE", "map_config", 1L, "{}", null);
    }
}
