package com.travel.service.mapper;

import com.travel.service.entity.ScenicSpot;
import com.travel.service.vo.ScenicStatRowVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface ScenicSpotMapper {
    List<ScenicSpot> findHotList();
    
    ScenicSpot findById(@Param("id") Long id);
    
    int insert(ScenicSpot scenicSpot);
    
    List<ScenicSpot> findByIds(@Param("ids") List<Long> ids);

    ScenicSpot findByIdForAdmin(@Param("id") Long id);

    long countPageAdmin(@Param("keyword") String keyword,
                        @Param("isHot") Integer isHot,
                        @Param("status") Integer status);

    List<ScenicSpot> selectPageAdmin(@Param("keyword") String keyword,
                                     @Param("isHot") Integer isHot,
                                     @Param("status") Integer status,
                                     @Param("offset") int offset,
                                     @Param("size") int size);

    int updateById(ScenicSpot scenicSpot);

    int deleteById(@Param("id") Long id);

    /** 管理端统计：各景点详情访问、收藏、打卡、评论 */
    List<ScenicStatRowVO> selectAdminStatRows();
}
