package com.travel.service.mapper;

import com.travel.service.entity.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface UserMapper {
    User findByOpenid(@Param("openid") String openid);
    
    int insert(User user);
    
    User findById(@Param("id") Long id);
    
    int update(User user);

    long countAdminPage(@Param("keyword") String keyword,
                        @Param("openid") String openid,
                        @Param("createTimeFrom") String createTimeFrom,
                        @Param("createTimeTo") String createTimeTo);

    List<User> selectAdminPage(@Param("keyword") String keyword,
                                         @Param("openid") String openid,
                                         @Param("createTimeFrom") String createTimeFrom,
                                         @Param("createTimeTo") String createTimeTo,
                                         @Param("offset") int offset,
                                         @Param("size") int size);

    int updateStatus(User user);
}
