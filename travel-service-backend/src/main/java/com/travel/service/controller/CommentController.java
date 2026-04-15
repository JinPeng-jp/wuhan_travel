package com.travel.service.controller;

import com.travel.service.entity.Comment;
import com.travel.service.mapper.CommentMapper;
import com.travel.service.mapper.ScenicSpotMapper;
import com.travel.service.service.UserBanService;
import com.travel.service.service.UserBanService.WriteBlock;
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
    private UserBanService userBanService;

    @GetMapping("/list")
    public Result<List<Comment>> list(@RequestParam Long scenicId) {
        List<Comment> comments = commentMapper.findByScenicId(scenicId);
        return Result.success(comments);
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
        if (req.getScenicId() == null || scenicSpotMapper.findById(req.getScenicId()) == null) {
            return Result.error(404, "景点不存在或已下架");
        }
        Comment comment = new Comment();
        comment.setUserId(userId);
        comment.setScenicId(req.getScenicId());
        comment.setContent(req.getContent());
        commentMapper.insert(comment);
        return Result.success(comment);
    }

    static class CommentRequest {
        private Long scenicId;
        private String content;
        public Long getScenicId() { return scenicId; }
        public void setScenicId(Long scenicId) { this.scenicId = scenicId; }
        public String getContent() { return content; }
        public void setContent(String content) { this.content = content; }
    }
}
