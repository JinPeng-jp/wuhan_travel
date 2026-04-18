package com.travel.service.mapper;

import com.travel.service.entity.HomeHotPoi;
import com.travel.service.vo.HomeHotRecommendItemVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface HomeHotPoiMapper {

    List<HomeHotPoi> selectAllOrdered();

    /** 小程序首页：仅启用槽位 + 上架 POI，按 slot_order */
    List<HomeHotRecommendItemVO> selectMiniListed();

    HomeHotPoi findById(@Param("id") long id);

    int countByPoiId(@Param("poiId") long poiId);

    int countByPoiIdExcept(@Param("poiId") long poiId, @Param("excludeId") long excludeId);

    int insert(HomeHotPoi row);

    int updateById(HomeHotPoi row);

    int deleteById(@Param("id") long id);

    int updateSlotOrder(@Param("id") long id, @Param("slotOrder") int slotOrder);
}
