package com.travel.service.mapper;

import com.travel.service.entity.Banner;
import org.apache.ibatis.annotations.Mapper;
import java.util.List;

@Mapper
public interface BannerMapper {
    List<Banner> findAll();
}
