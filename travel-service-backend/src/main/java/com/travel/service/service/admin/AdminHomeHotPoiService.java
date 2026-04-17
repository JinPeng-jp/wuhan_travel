package com.travel.service.service.admin;

import com.travel.service.entity.HomeHotPoi;

import java.util.List;

public interface AdminHomeHotPoiService {

    List<HomeHotPoi> list();

    HomeHotPoi create(HomeHotPoi body, long adminUserId);

    HomeHotPoi update(long id, HomeHotPoi body, long adminUserId);

    void updateStatus(long id, int status, long adminUserId);

    void delete(long id, long adminUserId);

    void reorder(List<Long> orderedIds, long adminUserId);
}
