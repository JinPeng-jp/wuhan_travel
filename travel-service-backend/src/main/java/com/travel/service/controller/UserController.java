package com.travel.service.controller;

import com.travel.service.entity.User;
import com.travel.service.entity.Checkin;
import com.travel.service.entity.Favorite;
import com.travel.service.entity.Comment;
import com.travel.service.mapper.UserMapper;
import com.travel.service.mapper.CheckinMapper;
import com.travel.service.mapper.FavoriteMapper;
import com.travel.service.mapper.CommentMapper;
import com.travel.service.mapper.FeedbackMapper;
import com.travel.service.entity.Feedback;
import com.travel.service.service.UserBanService;
import com.travel.service.service.UserBanService.WriteBlock;
import com.travel.service.vo.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserMapper userMapper;
    
    @Autowired
    private CheckinMapper checkinMapper;
    
    @Autowired
    private FavoriteMapper favoriteMapper;
    
    @Autowired
    private CommentMapper commentMapper;

    @Autowired
    private FeedbackMapper feedbackMapper;

    @Autowired
    private UserBanService userBanService;

    /** 用于确认当前运行的是本项目的最新后端（小程序可先请求此地址） */
    @GetMapping("/ping")
    public Result<String> ping() {
        return Result.success("travel-service-backend-ok");
    }

    @GetMapping("/info")
    public Result<User> info(@RequestHeader(value = "X-User-Id", required = false) Long userId) {
        if (userId == null) {
            return Result.error(401, "未登录");
        }
        User user = userMapper.findById(userId);
        if (user == null) {
            return Result.error(404, "用户不存在");
        }
        return Result.success(user);
    }

    @PostMapping("/login")
    public Result<User> login(@RequestBody LoginRequest req) {
        System.out.println("登录请求: openid=" + req.getOpenid() + ", nickname=" + req.getNickname() + ", avatar=" + req.getAvatar());
        
        if (req.getOpenid() == null || req.getOpenid().isEmpty()) {
            return Result.error(400, "openid不能为空");
        }
        
        // 限制头像 URL 长度（OSS 完整地址较长，需与库表字段一致）
        String avatar = req.getAvatar();
        if (avatar != null && avatar.length() > 2000) {
            avatar = avatar.substring(0, 2000);
        }
        
        User user = userMapper.findByOpenid(req.getOpenid());
        if (user == null) {
            user = new User();
            user.setOpenid(req.getOpenid());
            user.setNickname(req.getNickname() != null ? req.getNickname() : "游客" + System.currentTimeMillis());
            user.setAvatar(avatar);
            userMapper.insert(user);
            System.out.println("创建新用户: " + user.getId());
        } else if (req.getNickname() != null || req.getAvatar() != null) {
            if (req.getNickname() != null) user.setNickname(req.getNickname());
            if (avatar != null) user.setAvatar(avatar);
            userMapper.update(user);
            System.out.println("更新用户: " + user.getId());
        }
        return Result.success(user);
    }

    @PostMapping("/feedback")
    public Result<String> feedback(@RequestBody FeedbackRequest req, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        if (userId == null) {
            return Result.error(401, "未登录");
        }
        WriteBlock ban = userBanService.checkWriteAllowed(userId);
        if (ban != null) {
            return Result.error(ban.code(), ban.message());
        }
        if (req.getContent() == null || req.getContent().isBlank()) {
            return Result.error(400, "内容不能为空");
        }
        Feedback fb = new Feedback();
        fb.setUserId(userId);
        fb.setContent(req.getContent().trim());
        feedbackMapper.insert(fb);
        return Result.success("反馈已收到，感谢您的意见！");
    }
    
    // 获取当前用户的打卡列表
    @GetMapping("/checkins")
    public Result<List<Checkin>> getUserCheckins(@RequestHeader(value = "X-User-Id", required = false) Long userId) {
        if (userId == null) {
            return Result.error(401, "未登录");
        }
        List<Checkin> list = checkinMapper.findByUserId(userId);
        return Result.success(list);
    }
    
    // 获取当前用户的收藏列表
    @GetMapping("/favorites")
    public Result<List<Favorite>> getUserFavorites(@RequestHeader(value = "X-User-Id", required = false) Long userId) {
        if (userId == null) {
            return Result.error(401, "未登录");
        }
        List<Favorite> list = favoriteMapper.findListByUserId(userId);
        return Result.success(list);
    }
    
    // 获取当前用户的评论列表
    @GetMapping("/comments")
    public Result<List<Comment>> getUserComments(@RequestHeader(value = "X-User-Id", required = false) Long userId) {
        if (userId == null) {
            return Result.error(401, "未登录");
        }
        List<Comment> list = commentMapper.findByUserId(userId);
        return Result.success(list);
    }

    static class LoginRequest {
        private String openid;
        private String nickname;
        private String avatar;
        public String getOpenid() { return openid; }
        public void setOpenid(String openid) { this.openid = openid; }
        public String getNickname() { return nickname; }
        public void setNickname(String nickname) { this.nickname = nickname; }
        public String getAvatar() { return avatar; }
        public void setAvatar(String avatar) { this.avatar = avatar; }
    }

    static class FeedbackRequest {
        private String content;
        public String getContent() { return content; }
        public void setContent(String content) { this.content = content; }
    }
}
