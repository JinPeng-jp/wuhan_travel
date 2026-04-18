package com.travel.service.mapper;

import com.travel.service.entity.PoiCategory;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface PoiCategoryMapper {

    List<PoiCategory> selectAll();

    /** 小程序端：仅启用，顺序与后台「标签管理」一致 */
    List<PoiCategory> selectEnabledOrdered();

    PoiCategory findByCode(@Param("code") String code);

    int updateByCode(PoiCategory row);

    int insert(PoiCategory row);
}
