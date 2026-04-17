package com.travel.service.mapper;

import com.travel.service.entity.MapConfig;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface MapConfigMapper {

    MapConfig selectSingleton();

    int updateSingleton(MapConfig row);
}
