package com.travel.service.mapper;

import com.travel.service.entity.Favorite;
import com.travel.service.vo.admin.ScenicUserActionJoinRow;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface FavoriteMapper {
    Favorite findByUserAndScenic(@Param("userId") Long userId, @Param("scenicId") Long scenicId);

    Favorite findByUserAndPoi(@Param("userId") Long userId, @Param("poiId") Long poiId);
    
    int insert(Favorite favorite);
    
    int deleteByUserAndScenic(@Param("userId") Long userId, @Param("scenicId") Long scenicId);

    int deleteByUserAndPoi(@Param("userId") Long userId, @Param("poiId") Long poiId);
    
    List<Long> findScenicIdsByUser(@Param("userId") Long userId);
    
    int countByScenicId(@Param("scenicId") Long scenicId);

    int countByPoiId(@Param("poiId") Long poiId);

    int countByUserId(@Param("userId") Long userId);
    
    // 获取用户的完整收藏列表（带景点信息）
    List<Favorite> findListByUserId(@Param("userId") Long userId);

    /** 管理端：某景点收藏用户分页（按收藏时间倒序） */
    List<ScenicUserActionJoinRow> selectFavoriteUsersPageByScenicId(@Param("scenicId") long scenicId,
                                                                    @Param("offset") int offset,
                                                                    @Param("size") int size);

    /** 管理端：某用户收藏分页 */
    List<Favorite> selectPageByUserId(@Param("userId") long userId,
                                      @Param("offset") int offset,
                                      @Param("size") int size);

    List<ScenicUserActionJoinRow> selectFavoriteUsersPageByPoiId(@Param("poiId") long poiId,
                                                                 @Param("offset") int offset,
                                                                 @Param("size") int size);
}
