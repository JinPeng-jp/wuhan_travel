package com.travel.service.mapper;

import com.travel.service.entity.AIKnowledgeDoc;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface AIKnowledgeDocMapper {
    int insert(AIKnowledgeDoc doc);

    List<AIKnowledgeDoc> selectByTypeAndRef(@Param("docType") String docType,
                                            @Param("refId") Long refId);

    List<AIKnowledgeDoc> selectAllForSearch();

    List<AIKnowledgeDoc> searchForAi(@Param("keyword") String keyword,
                                     @Param("limit") int limit);
}
