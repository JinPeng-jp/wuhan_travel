package com.travel.service.mapper;

import com.travel.service.vo.admin.StatAppCommentRowVO;
import com.travel.service.vo.admin.StatFavLikeRowVO;
import com.travel.service.vo.admin.StatPageViewRowVO;
import com.travel.service.vo.admin.StatPoiCheckinRowVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface AdminStatsDetailMapper {

    long countPageViews();

    List<StatPageViewRowVO> selectPageViews(@Param("offset") int offset, @Param("limit") int limit);

    long countFavLikes();

    List<StatFavLikeRowVO> selectFavLikes(@Param("offset") int offset, @Param("limit") int limit);

    long countPoiCheckins();

    List<StatPoiCheckinRowVO> selectPoiCheckins(@Param("offset") int offset, @Param("limit") int limit);

    long countAppComments();

    List<StatAppCommentRowVO> selectAppComments(@Param("offset") int offset, @Param("limit") int limit);
}
