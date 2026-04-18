package com.travel.service.controller;

import com.travel.service.entity.User;
import com.travel.service.entity.Checkin;
import com.travel.service.entity.Favorite;
import com.travel.service.entity.Comment;
import com.travel.service.mapper.UserMapper;
import com.travel.service.mapper.CheckinMapper;
import com.travel.service.mapper.FavoriteMapper;
import com.travel.service.mapper.CommentMapper;
import com.travel.service.entity.UserPageView;
import com.travel.service.mapper.FeedbackMapper;
import com.travel.service.mapper.FeedbackMessageMapper;
import com.travel.service.mapper.UserPageViewMapper;
import com.travel.service.entity.Feedback;
import com.travel.service.entity.FeedbackMessage;
import com.travel.service.vo.user.UserFeedbackDetailVo;
import com.travel.service.service.UserBanService;
import com.travel.service.service.UserBanService.WriteBlock;
import com.travel.service.vo.Result;
import com.travel.service.vo.admin.PageResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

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
    private FeedbackMessageMapper feedbackMessageMapper;

    @Autowired
    private UserBanService userBanService;

    @Autowired
    private UserPageViewMapper userPageViewMapper;

    private static final Set<String> PAGE_VIEW_TYPES = Set.of(
            "SCENIC", "POI", "ACTIVITY", "STRATEGY", "FEEDBACK");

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

    /**
     * 小程序详情页浏览上报；需已登录（X-User-Id）。每次进入详情页记一条，同一用户多次进入累计多次。
     */
    @PostMapping("/page-view")
    public Result<Map<String, Object>> recordPageView(@RequestBody PageViewRequest req,
                                                      @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        Map<String, Object> body = new HashMap<>();
        if (userId == null || userId <= 0) {
            body.put("recorded", false);
            body.put("reason", "no_user");
            return Result.success(body);
        }
        if (req == null || req.getTargetId() == null || req.getTargetId() <= 0) {
            return Result.error(400, "targetId 无效");
        }
        String type = req.getTargetType() == null ? "" : req.getTargetType().trim().toUpperCase(Locale.ROOT);
        if (!PAGE_VIEW_TYPES.contains(type)) {
            return Result.error(400, "非法 targetType");
        }
        UserPageView row = new UserPageView();
        row.setUserId(userId);
        row.setTargetType(type);
        row.setTargetId(req.getTargetId());
        row.setClientTs(req.getClientTs());
        userPageViewMapper.insert(row);
        body.put("recorded", true);
        return Result.success(body);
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
        FeedbackMessage cm = new FeedbackMessage();
        cm.setFeedbackId(fb.getId());
        cm.setSender("USER");
        cm.setKind("COMPLAINT");
        cm.setBody(fb.getContent());
        feedbackMessageMapper.insert(cm);
        return Result.success("反馈已收到，感谢您的意见！");
    }

    /** 当前用户投诉列表（分页） */
    @GetMapping("/feedback/page")
    public Result<PageResult<Feedback>> feedbackPage(
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        if (userId == null) {
            return Result.error(401, "未登录");
        }
        int p = Math.max(page, 1);
        int s = Math.min(Math.max(size, 1), 50);
        int offset = (p - 1) * s;
        long total = feedbackMapper.countByUserId(userId);
        List<Feedback> records = total == 0 ? Collections.emptyList()
                : feedbackMapper.selectPageByUserId(userId, offset, s);
        PageResult<Feedback> pr = new PageResult<>();
        pr.setRecords(records);
        pr.setTotal(total);
        return Result.success(pr);
    }

    /** 当前用户单条投诉详情（含按时间排序的对话 messages） */
    @GetMapping("/feedback/{id}")
    public Result<UserFeedbackDetailVo> feedbackDetail(@PathVariable long id,
                                                         @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        if (userId == null) {
            return Result.error(401, "未登录");
        }
        Feedback f = feedbackMapper.findById(id);
        if (f == null || !userId.equals(f.getUserId())) {
            return Result.error(404, "反馈不存在");
        }
        List<FeedbackMessage> fromDb = feedbackMessageMapper.listByFeedbackId(id);
        List<FeedbackMessage> timeline = mergeFeedbackTimeline(f, fromDb);
        UserFeedbackDetailVo vo = new UserFeedbackDetailVo();
        vo.setFeedback(f);
        vo.setMessages(timeline);
        return Result.success(vo);
    }

    /** 用户对已回复的工单确认满意，结束后不可再操作 */
    @PostMapping("/feedback/{id}/satisfy")
    public Result<String> feedbackSatisfy(@PathVariable long id,
                                          @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        if (userId == null) {
            return Result.error(401, "未登录");
        }
        int n = feedbackMapper.userConfirmSatisfied(id, userId);
        if (n == 0) {
            return Result.error(400, "当前状态不可确认，或工单不存在");
        }
        return Result.success("感谢您的确认，工单已结束");
    }

    /** 用户对当前答复不满意，工单退回待处理，管理员需再次答复 */
    @PostMapping("/feedback/{id}/unsatisfied")
    public Result<String> feedbackUnsatisfied(
            @PathVariable long id,
            @RequestBody(required = false) UnsatisfiedBody body,
            @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        if (userId == null) {
            return Result.error(401, "未登录");
        }
        String note = null;
        if (body != null && body.getNote() != null) {
            String t = body.getNote().trim();
            if (!t.isEmpty()) {
                note = t.length() > 500 ? t.substring(0, 500) : t;
            }
        }
        String noteForRow = note != null ? note : "（用户未填写补充说明）";
        int n = feedbackMapper.userMarkUnsatisfied(id, userId, noteForRow);
        if (n == 0) {
            return Result.error(400, "当前状态不可操作，或工单不存在");
        }
        FeedbackMessage um = new FeedbackMessage();
        um.setFeedbackId(id);
        um.setSender("USER");
        um.setKind("USER_UNSATISFIED");
        um.setBody(noteForRow);
        feedbackMessageMapper.insert(um);
        return Result.success("已反馈给工作人员，请稍候查看新的回复");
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

    static class UnsatisfiedBody {
        private String note;

        public String getNote() {
            return note;
        }

        public void setNote(String note) {
            this.note = note;
        }
    }

    /**
     * 合并 message 表与主表字段：表无数据时用主表拼时间线；有数据时补齐历史上未写入子表的答复/不满意记录。
     */
    private static List<FeedbackMessage> mergeFeedbackTimeline(Feedback f, List<FeedbackMessage> fromDb) {
        List<FeedbackMessage> db = new ArrayList<>();
        if (fromDb != null) {
            db.addAll(fromDb);
        }
        if (db.isEmpty()) {
            return buildLegacyTimeline(f);
        }
        boolean hasComplaint = db.stream().anyMatch(m -> "COMPLAINT".equals(m.getKind()));
        if (!hasComplaint && f.getContent() != null && !f.getContent().isBlank()) {
            FeedbackMessage m = new FeedbackMessage();
            m.setSender("USER");
            m.setKind("COMPLAINT");
            m.setBody(f.getContent().trim());
            m.setCreateTime(f.getCreateTime());
            db.add(0, m);
        }
        boolean hasAdmin = db.stream().anyMatch(m -> "ADMIN_REPLY".equals(m.getKind()));
        if (!hasAdmin && f.getAdminReply() != null && !f.getAdminReply().isBlank()) {
            FeedbackMessage m = new FeedbackMessage();
            m.setSender("ADMIN");
            m.setKind("ADMIN_REPLY");
            m.setBody(f.getAdminReply().trim());
            m.setCreateTime(f.getAdminRepliedAt() != null ? f.getAdminRepliedAt() : f.getHandledAt());
            db.add(m);
        }
        boolean hasUnsat = db.stream().anyMatch(m -> "USER_UNSATISFIED".equals(m.getKind()));
        if (!hasUnsat && f.getUserUnsatisfiedAt() != null) {
            FeedbackMessage m = new FeedbackMessage();
            m.setSender("USER");
            m.setKind("USER_UNSATISFIED");
            String b = f.getUserUnsatisfiedNote();
            m.setBody(b != null && !b.isBlank() ? b : "（用户未填写补充说明）");
            m.setCreateTime(f.getUserUnsatisfiedAt());
            db.add(m);
        }
        db.sort(Comparator
                .comparing(FeedbackMessage::getCreateTime, Comparator.nullsLast(Comparator.naturalOrder()))
                .thenComparing(FeedbackMessage::getId, Comparator.nullsLast(Comparator.naturalOrder())));
        return db;
    }

    private static List<FeedbackMessage> buildLegacyTimeline(Feedback f) {
        List<FeedbackMessage> list = new ArrayList<>();
        if (f.getContent() != null && !f.getContent().isBlank()) {
            FeedbackMessage m = new FeedbackMessage();
            m.setSender("USER");
            m.setKind("COMPLAINT");
            m.setBody(f.getContent().trim());
            m.setCreateTime(f.getCreateTime());
            list.add(m);
        }
        if (f.getAdminReply() != null && !f.getAdminReply().isBlank()) {
            FeedbackMessage m = new FeedbackMessage();
            m.setSender("ADMIN");
            m.setKind("ADMIN_REPLY");
            m.setBody(f.getAdminReply().trim());
            m.setCreateTime(f.getAdminRepliedAt() != null ? f.getAdminRepliedAt() : f.getHandledAt());
            list.add(m);
        }
        if (f.getUserUnsatisfiedAt() != null) {
            FeedbackMessage m = new FeedbackMessage();
            m.setSender("USER");
            m.setKind("USER_UNSATISFIED");
            String b = f.getUserUnsatisfiedNote();
            m.setBody(b != null && !b.isBlank() ? b : "（用户未填写补充说明）");
            m.setCreateTime(f.getUserUnsatisfiedAt());
            list.add(m);
        }
        return list;
    }

    public static class PageViewRequest {
        private String targetType;
        private Long targetId;
        private Long clientTs;

        public String getTargetType() {
            return targetType;
        }

        public void setTargetType(String targetType) {
            this.targetType = targetType;
        }

        public Long getTargetId() {
            return targetId;
        }

        public void setTargetId(Long targetId) {
            this.targetId = targetId;
        }

        public Long getClientTs() {
            return clientTs;
        }

        public void setClientTs(Long clientTs) {
            this.clientTs = clientTs;
        }
    }
}
