package com.travel.service.mapper;

import com.travel.service.entity.ScenicSpot;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface ScenicSpotMapper {
    List<ScenicSpot> findHotList();
    
    ScenicSpot findById(@Param("id") Long id);
    
    int insert(ScenicSpot scenicSpot);
    
    List<ScenicSpot> findByIds(@Param("ids") List<Long> ids);
}
