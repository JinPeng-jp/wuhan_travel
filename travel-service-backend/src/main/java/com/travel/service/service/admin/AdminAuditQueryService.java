package com.travel.service.service.admin;

import com.travel.service.entity.AdminAuditLog;
import com.travel.service.vo.admin.PageResult;

public interface AdminAuditQueryService {

    PageResult<AdminAuditLog> page(int page, int size, Long adminUserId, String resourceType,
                                   String action, String startTime, String endTime);
}
