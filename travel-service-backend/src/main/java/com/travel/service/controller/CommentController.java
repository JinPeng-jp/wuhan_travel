package com.travel.service.controller;

import com.travel.service.entity.Comment;
import com.travel.service.mapper.CommentMapper;
import com.travel.service.mapper.PoiMapper;
import com.travel.service.mapper.ScenicSpotMapper;
import com.travel.service.mapper.StrategyMapper;
import com.travel.service.service.UserBanService;
import com.travel.service.service.UserBanService.WriteBlock;
import com.travel.service.vo.PoiCardVO;
import com.travel.service.vo.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/comment")
@CrossOrigin(origins = "*")
public class CommentController {

    @Autowired
    private CommentMapper commentMapper;

    @Autowired
    private ScenicSpotMapper scenicSpotMapper;

    @Autowired
    private PoiMapper poiMapper;

    @Autowired
    private UserBanService userBanService;

    @Autowired
    private StrategyMapper strategyMapper;

    @GetMapping("/list")
    public Result<List<Comment>> list(@RequestParam(required = false) Long scenicId,
                                       @RequestParam(required = false) Long poiId,
                                       @RequestParam(required = false) Long strategyId) {
        if (strategyId != null && strategyId > 0) {
            return Result.success(commentMapper.findByStrategyId(strategyId));
        }
        if (poiId != null && poiId > 0) {
            return Result.success(commentMapper.findByPoiId(poiId));
        }
        if (scenicId != null && scenicId > 0) {
            return Result.success(commentMapper.findByScenicId(scenicId));
        }
        return Result.error(400, "请传入 scenicId、poiId 或 strategyId");
    }

    @PostMapping("/add")
    public Result<Comment> add(@RequestBody CommentRequest req, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        if (userId == null) {
            return Result.error(401, "User not logged in");
        }
        WriteBlock ban = userBanService.checkWriteAllowed(userId);
        if (ban != null) {
            return Result.error(ban.code(), ban.message());
        }
        if (req.getContent() == null || req.getContent().isBlank()) {
            return Result.error(400, "评论内容不能为空");
        }
        Comment comment = new Comment();
        comment.setUserId(userId);
        comment.setContent(req.getContent().trim());

        if (req.getStrategyId() != null && req.getStrategyId() > 0) {
            if (strategyMapper.selectPublishedById(req.getStrategyId()) == null) {
                return Result.error(404, "攻略不存在或已下架");
            }
            comment.setStrategyId(req.getStrategyId());
            comment.setScenicId(null);
            comment.setPoiId(null);
        } else if (req.getPoiId() != null && req.getPoiId() > 0) {
            PoiCardVO p = poiMapper.findCardById(req.getPoiId());
            if (p == null) {
                return Result.error(404, "点位不存在或已下架");
            }
            comment.setPoiId(req.getPoiId());
            comment.setScenicId(null);
            comment.setStrategyId(null);
        } else if (req.getScenicId() != null && req.getScenicId() > 0) {
            if (scenicSpotMapper.findById(req.getScenicId()) == null) {
                return Result.error(404, "景点不存在或已下架");
            }
            comment.setScenicId(req.getScenicId());
            Long linkedPoi = poiMapper.findIdByLegacyScenicId(req.getScenicId());
            comment.setPoiId(linkedPoi);
            comment.setStrategyId(null);
        } else {
            return Result.error(400, "请传入 scenicId、poiId 或 strategyId");
        }

        commentMapper.insert(comment);
        return Result.success(comment);
    }

    static class CommentRequest {
        private Long scenicId;
        private Long poiId;
        private Long strategyId;
        private String content;

        public Long getScenicId() {
            return scenicId;
        }

        public void setScenicId(Long scenicId) {
            this.scenicId = scenicId;
        }

        public Long getPoiId() {
            return poiId;
        }

        public void setPoiId(Long poiId) {
            this.poiId = poiId;
        }

        public Long getStrategyId() {
            return strategyId;
        }

        public void setStrategyId(Long strategyId) {
            this.strategyId = strategyId;
        }

        public String getContent() {
            return content;
        }

        public void setContent(String content) {
            this.content = content;
        }
    }
}
