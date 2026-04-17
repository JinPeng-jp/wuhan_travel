package com.travel.service.service.admin;

import com.travel.service.entity.Activity;
import com.travel.service.vo.admin.PageResult;

public interface AdminActivityService {

    PageResult<Activity> page(int page, int size, String keyword, Integer status, String eventDateFrom, String eventDateTo);

    Activity getById(long id);

    Activity create(Activity body, long adminUserId);

    Activity update(long id, Activity body, long adminUserId);

    void updateStatus(long id, int status, long adminUserId);
}
