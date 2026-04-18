package com.travel.service.mapper;

import com.travel.service.entity.UserPageView;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface UserPageViewMapper {

    int insert(UserPageView row);
}
