package com.travel.service.service.admin;

import com.travel.service.entity.MapConfig;

public interface AdminMapConfigService {

    MapConfig get();

    void update(MapConfig body, long adminUserId);
}
