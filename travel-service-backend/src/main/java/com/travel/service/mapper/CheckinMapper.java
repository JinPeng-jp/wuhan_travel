package com.travel.service.mapper;

import com.travel.service.entity.Checkin;
import com.travel.service.vo.admin.ScenicUserActionJoinRow;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface CheckinMapper {
    int insert(Checkin checkin);
    
    List<Checkin> findByUserId(@Param("userId") Long userId);
    
    boolean existsToday(@Param("userId") Long userId, @Param("scenicId") Long scenicId);

    boolean existsTodayByPoiId(@Param("userId") Long userId, @Param("poiId") Long poiId);

    int countByScenicId(@Param("scenicId") Long scenicId);

    int countByPoiId(@Param("poiId") Long poiId);

    int countByUserId(@Param("userId") Long userId);

    /** 管理端：某景点打卡记录分页（按时间倒序，同一用户可多条） */
    List<ScenicUserActionJoinRow> selectCheckinUsersPageByScenicId(@Param("scenicId") long scenicId,
                                                                   @Param("offset") int offset,
                                                                   @Param("size") int size);

    List<ScenicUserActionJoinRow> selectCheckinUsersPageByPoiId(@Param("poiId") long poiId,
                                                                @Param("offset") int offset,
                                                                @Param("size") int size);

    /** 管理端：某用户打卡分页 */
    List<Checkin> selectPageByUserId(@Param("userId") long userId,
                                     @Param("offset") int offset,
                                     @Param("size") int size);
}
