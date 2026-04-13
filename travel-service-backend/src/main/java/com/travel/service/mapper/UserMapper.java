package com.travel.service.mapper;

import com.travel.service.entity.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface UserMapper {
    User findByOpenid(@Param("openid") String openid);
    
    int insert(User user);
    
    User findById(@Param("id") Long id);
    
    int update(User user);
}
