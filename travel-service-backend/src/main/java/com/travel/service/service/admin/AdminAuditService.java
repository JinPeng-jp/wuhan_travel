package com.travel.service.service.admin;

import com.travel.service.entity.AdminAuditLog;
import com.travel.service.mapper.AdminAuditLogMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class AdminAuditService {

    @Autowired
    private AdminAuditLogMapper adminAuditLogMapper;

    public void log(long adminUserId, String action, String resourceType, Long resourceId, String detailJson, String ip) {
        AdminAuditLog log = new AdminAuditLog();
        log.setAdminUserId(adminUserId);
        log.setAction(action);
        log.setResourceType(resourceType);
        log.setResourceId(resourceId);
        log.setDetailJson(detailJson);
        log.setIp(ip);
        adminAuditLogMapper.insert(log);
    }
}
