package com.travel.service.mapper;

import com.travel.service.vo.PoiCardVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface PoiMapper {

    List<PoiCardVO> findCardListByCategoryCode(@Param("code") String code);

    PoiCardVO findCardById(@Param("id") Long id);

    Long findIdByLegacyScenicId(@Param("legacyScenicId") Long legacyScenicId);

    /** 管理端：是否存在该 POI（含下架） */
    int countById(@Param("id") Long id);
}
