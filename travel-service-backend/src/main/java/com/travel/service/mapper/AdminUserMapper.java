package com.travel.service.mapper;

import com.travel.service.entity.AdminUser;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface AdminUserMapper {

    AdminUser findById(@Param("id") Long id);

    AdminUser findByUsername(@Param("username") String username);

    int insert(AdminUser row);

    int update(AdminUser row);

    long countAll();
}
