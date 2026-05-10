package com.travel.service.mapper;

import com.travel.service.entity.PoiSpot;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface PoiSpotMapper {

    PoiSpot findByIdForAdmin(@Param("id") long id);

    long countPageAdmin(@Param("tagCode") String tagCode,
                        @Param("keyword") String keyword,
                        @Param("status") Integer status,
                        @Param("isHot") Integer isHot);

    List<PoiSpot> selectPageAdmin(@Param("tagCode") String tagCode,
                                   @Param("keyword") String keyword,
                                   @Param("status") Integer status,
                                   @Param("isHot") Integer isHot,
                                   @Param("offset") int offset,
                                   @Param("size") int size);

    List<PoiSpot> searchForAi(@Param("keyword") String keyword,
                              @Param("limit") int limit);

    Long findCategoryIdByCode(@Param("code") String code);

    int insert(PoiSpot row);

    int updateById(PoiSpot row);

    int deleteById(@Param("id") long id);
}
