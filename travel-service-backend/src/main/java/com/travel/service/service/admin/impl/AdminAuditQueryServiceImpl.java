package com.travel.service.service.admin.impl;

import com.travel.service.entity.AdminAuditLog;
import com.travel.service.mapper.AdminAuditLogMapper;
import com.travel.service.service.admin.AdminAuditQueryService;
import com.travel.service.vo.admin.PageResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;

@Service
public class AdminAuditQueryServiceImpl implements AdminAuditQueryService {

    @Autowired
    private AdminAuditLogMapper adminAuditLogMapper;

    @Override
    public PageResult<AdminAuditLog> page(int page, int size, Long adminUserId, String resourceType,
                                          String action, String startTime, String endTime) {
        int p = Math.max(page, 1);
        int s = Math.min(Math.max(size, 1), 100);
        int offset = (p - 1) * s;
        String act = action != null && !action.isBlank() ? action.trim() : null;
        String rt = resourceType != null && !resourceType.isBlank() ? resourceType.trim() : null;
        long total = adminAuditLogMapper.countPage(adminUserId, rt, act, startTime, endTime);
        List<AdminAuditLog> records = total == 0 ? Collections.emptyList()
                : adminAuditLogMapper.selectPage(adminUserId, rt, act, startTime, endTime, offset, s);
        PageResult<AdminAuditLog> pr = new PageResult<>();
        pr.setRecords(records);
        pr.setTotal(total);
        return pr;
    }
}
