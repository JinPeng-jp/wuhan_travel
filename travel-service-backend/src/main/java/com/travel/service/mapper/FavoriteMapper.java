package com.travel.service.mapper;

import com.travel.service.entity.Favorite;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface FavoriteMapper {
    Favorite findByUserAndScenic(@Param("userId") Long userId, @Param("scenicId") Long scenicId);
    
    int insert(Favorite favorite);
    
    int deleteByUserAndScenic(@Param("userId") Long userId, @Param("scenicId") Long scenicId);
    
    List<Long> findScenicIdsByUser(@Param("userId") Long userId);
    
    int countByScenicId(@Param("scenicId") Long scenicId);
    
    // 获取用户的完整收藏列表（带景点信息）
    List<Favorite> findListByUserId(@Param("userId") Long userId);
}
