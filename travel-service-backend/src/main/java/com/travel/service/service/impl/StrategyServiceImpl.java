package com.travel.service.service.impl;

import com.travel.service.entity.Strategy;
import com.travel.service.mapper.StrategyMapper;
import com.travel.service.service.StrategyService;
import com.travel.service.vo.StrategyDetailVO;
import com.travel.service.vo.StrategyLikeResultVO;
import com.travel.service.vo.StrategyListItemVO;
import com.travel.service.vo.StrategyListPageVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class StrategyServiceImpl implements StrategyService {

    private static final DateTimeFormatter DAY = DateTimeFormatter.ISO_LOCAL_DATE;

    @Autowired
    private StrategyMapper strategyMapper;

    @Override
    public StrategyListPageVO listPublished(String tag, int page, int size) {
        int p = Math.max(page, 1);
        int s = Math.min(Math.max(size, 1), 50);
        int offset = (p - 1) * s;
        String t = tag == null ? null : tag.strip();
        if (t != null && t.isEmpty()) {
            t = null;
        }
        long total = strategyMapper.countPublished(t);
        List<Strategy> rows = strategyMapper.selectPublishedList(t, offset, s);
        StrategyListPageVO vo = new StrategyListPageVO();
        vo.setTotal(total);
        vo.setList(rows.stream().map(this::toListItem).collect(Collectors.toList()));
        return vo;
    }

    @Override
    public StrategyDetailVO getDetail(long id, Long userId) {
        if (id <= 0) {
            return null;
        }
        Strategy row = strategyMapper.selectPublishedById(id);
        if (row == null) {
            return null;
        }
        StrategyDetailVO vo = new StrategyDetailVO();
        copyListFields(row, vo);
        String body = row.getContent();
        vo.setContent(body != null ? body.strip() : "");
        boolean liked = userId != null && userId > 0 && strategyMapper.countUserLike(userId, id) > 0;
        vo.setLiked(liked);
        return vo;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public StrategyLikeResultVO like(long strategyId, long userId) {
        Strategy row = strategyMapper.selectPublishedById(strategyId);
        if (row == null) {
            return null;
        }
        int inserted = strategyMapper.insertUserLikeIgnore(userId, strategyId);
        if (inserted > 0) {
            strategyMapper.incrementLikeCount(strategyId);
        }
        Strategy after = strategyMapper.selectPublishedById(strategyId);
        int cnt = after != null && after.getLikeCount() != null ? after.getLikeCount() : 0;
        StrategyLikeResultVO r = new StrategyLikeResultVO();
        r.setLiked(true);
        r.setLikeCount(cnt);
        return r;
    }

    private StrategyListItemVO toListItem(Strategy s) {
        StrategyListItemVO vo = new StrategyListItemVO();
        copyListFields(s, vo);
        return vo;
    }

    private void copyListFields(Strategy s, StrategyListItemVO vo) {
        vo.setId(s.getId());
        vo.setTitle(s.getTitle());
        vo.setSummary(s.getSummary());
        vo.setCoverImage(s.getCoverImage());
        vo.setAuthorName(s.getAuthorName());
        vo.setTag(s.getTag());
        vo.setLikeCount(s.getLikeCount() != null ? s.getLikeCount() : 0);
        LocalDateTime pub = s.getPublishedAt();
        vo.setPublishedAt(pub != null ? pub.toLocalDate().format(DAY) : null);
    }
}
