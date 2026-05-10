package com.travel.service.mapper;

import com.travel.service.entity.Strategy;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface StrategyMapper {

    List<Strategy> selectPublishedList(@Param("tag") String tag,
                                       @Param("offset") int offset,
                                       @Param("limit") int limit);

    long countPublished(@Param("tag") String tag);

    Strategy selectPublishedById(@Param("id") long id);

    int incrementLikeCount(@Param("id") long id);

    int insertUserLikeIgnore(@Param("userId") long userId, @Param("strategyId") long strategyId);

    int countUserLike(@Param("userId") long userId, @Param("strategyId") long strategyId);

    /** 管理端 / 校验：任意状态 */
    Strategy selectByIdAnyStatus(@Param("id") long id);

    long countPageAdmin(@Param("keyword") String keyword,
                        @Param("tag") String tag,
                        @Param("status") Integer status);

    List<Strategy> selectPageAdmin(@Param("keyword") String keyword,
                                   @Param("tag") String tag,
                                   @Param("status") Integer status,
                                   @Param("offset") int offset,
                                   @Param("size") int size);

    List<Strategy> searchForAi(@Param("keyword") String keyword,
                               @Param("limit") int limit);

    int insert(Strategy row);

    int updateById(Strategy row);

    int deleteById(@Param("id") long id);
}
