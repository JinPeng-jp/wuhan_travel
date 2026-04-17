package com.travel.service.mapper;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface PoiSpotTagMapper {

    int deleteByPoiId(@Param("poiId") long poiId);

    int insert(@Param("poiId") long poiId, @Param("tagCode") String tagCode);

    List<String> selectTagCodesByPoiId(@Param("poiId") long poiId);
}
