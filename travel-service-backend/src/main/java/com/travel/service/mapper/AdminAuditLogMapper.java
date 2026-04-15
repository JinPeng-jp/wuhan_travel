package com.travel.service.mapper;

import com.travel.service.entity.AdminAuditLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface AdminAuditLogMapper {

    int insert(AdminAuditLog row);

    long countPage(@Param("adminUserId") Long adminUserId,
                   @Param("resourceType") String resourceType,
                   @Param("action") String action,
                   @Param("startTime") String startTime,
                   @Param("endTime") String endTime);

    List<AdminAuditLog> selectPage(@Param("adminUserId") Long adminUserId,
                                   @Param("resourceType") String resourceType,
                                   @Param("action") String action,
                                   @Param("startTime") String startTime,
                                   @Param("endTime") String endTime,
                                   @Param("offset") int offset,
                                   @Param("size") int size);
}
