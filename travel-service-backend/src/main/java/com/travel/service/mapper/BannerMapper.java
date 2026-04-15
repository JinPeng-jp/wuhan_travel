package com.travel.service.mapper;

import com.travel.service.entity.Banner;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface BannerMapper {
    List<Banner> findAll();

    Banner findById(@Param("id") Long id);

    int insert(Banner banner);

    int updateById(Banner banner);

    int deleteById(@Param("id") Long id);
}
