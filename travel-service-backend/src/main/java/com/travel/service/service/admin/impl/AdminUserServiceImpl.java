package com.travel.service.service.admin.impl;

import com.travel.service.entity.Checkin;
import com.travel.service.entity.Comment;
import com.travel.service.entity.Favorite;
import com.travel.service.entity.Feedback;
import com.travel.service.entity.User;
import com.travel.service.mapper.CheckinMapper;
import com.travel.service.mapper.CommentMapper;
import com.travel.service.mapper.FavoriteMapper;
import com.travel.service.mapper.FeedbackMapper;
import com.travel.service.mapper.UserMapper;
import com.travel.service.service.admin.AdminAuditService;
import com.travel.service.service.admin.AdminCommentService;
import com.travel.service.service.admin.AdminUserService;
import com.travel.service.util.OpenidMaskUtil;
import com.travel.service.vo.admin.AdminUserDetailVO;
import com.travel.service.vo.admin.AdminUserRowVO;
import com.travel.service.vo.admin.AdminUserStatsVO;
import com.travel.service.vo.admin.PageResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminUserServiceImpl implements AdminUserService {

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private FavoriteMapper favoriteMapper;

    @Autowired
    private CommentMapper commentMapper;

    @Autowired
    private CheckinMapper checkinMapper;

    @Autowired
    private FeedbackMapper feedbackMapper;

    @Autowired
    private AdminCommentService adminCommentService;

    @Autowired
    private AdminAuditService adminAuditService;

    @Override
    public PageResult<AdminUserRowVO> page(int page, int size, String keyword, String openid,
                                           String createTimeFrom, String createTimeTo) {
        int p = Math.max(page, 1);
        int s = Math.min(Math.max(size, 1), 100);
        int offset = (p - 1) * s;
        String kw = keyword != null && !keyword.isBlank() ? keyword.trim() : null;
        String oid = openid != null && !openid.isBlank() ? openid.trim() : null;
        long total = userMapper.countAdminPage(kw, oid, createTimeFrom, createTimeTo);
        List<User> users = total == 0 ? Collections.emptyList()
                : userMapper.selectAdminPage(kw, oid, createTimeFrom, createTimeTo, offset, s);
        List<AdminUserRowVO> rows = users.stream().map(this::toRow).collect(Collectors.toList());
        PageResult<AdminUserRowVO> pr = new PageResult<>();
        pr.setRecords(rows);
        pr.setTotal(total);
        return pr;
    }

    private AdminUserRowVO toRow(User u) {
        AdminUserRowVO r = new AdminUserRowVO();
        r.setId(u.getId());
        r.setOpenidMasked(OpenidMaskUtil.mask(u.getOpenid()));
        r.setNickname(u.getNickname());
        r.setAvatar(u.getAvatar());
        r.setStatus(u.getStatus() != null ? u.getStatus() : 1);
        r.setCreateTime(u.getCreateTime());
        return r;
    }

    @Override
    public AdminUserDetailVO detail(long id) {
        User u = userMapper.findById(id);
        if (u == null) {
            throw new IllegalArgumentException("用户不存在");
        }
        AdminUserDetailVO vo = new AdminUserDetailVO();
        vo.setId(u.getId());
        vo.setOpenidMasked(OpenidMaskUtil.mask(u.getOpenid()));
        vo.setNickname(u.getNickname());
        vo.setAvatar(u.getAvatar());
        vo.setStatus(u.getStatus() != null ? u.getStatus() : 1);
        vo.setBanReason(u.getBanReason());
        vo.setBanUntil(u.getBanUntil());
        vo.setCreateTime(u.getCreateTime());
        AdminUserStatsVO st = new AdminUserStatsVO();
        st.setFavoriteCount(favoriteMapper.countByUserId(id));
        st.setCommentCount(commentMapper.countByUserId(id));
        st.setCheckinCount(checkinMapper.countByUserId(id));
        st.setFeedbackCount(feedbackMapper.countByUserId(id));
        vo.setStats(st);
        return vo;
    }

    @Override
    @Transactional
    public void updateStatus(long id, int status, String banReason, java.time.LocalDateTime banUntil,
                             long adminUserId, String clientIp) {
        if (status != 0 && status != 1) {
            throw new IllegalArgumentException("status 只能为 0 或 1");
        }
        User u = userMapper.findById(id);
        if (u == null) {
            throw new IllegalArgumentException("用户不存在");
        }
        u.setStatus(status);
        u.setBanReason(banReason);
        u.setBanUntil(banUntil);
        userMapper.updateStatus(u);
        adminAuditService.log(adminUserId, "USER_STATUS", "user", id, "{\"status\":" + status + "}", clientIp);
    }

    @Override
    public PageResult<Comment> userComments(long userId, int page, int size) {
        requireUser(userId);
        return adminCommentService.pageByUser(userId, page, size);
    }

    @Override
    public PageResult<Favorite> userFavorites(long userId, int page, int size) {
        requireUser(userId);
        int p = Math.max(page, 1);
        int s = Math.min(Math.max(size, 1), 100);
        int offset = (p - 1) * s;
        long total = favoriteMapper.countByUserId(userId);
        List<Favorite> records = total == 0
                ? Collections.emptyList()
                : favoriteMapper.selectPageByUserId(userId, offset, s);
        PageResult<Favorite> pr = new PageResult<>();
        pr.setRecords(records);
        pr.setTotal(total);
        return pr;
    }

    @Override
    public PageResult<Checkin> userCheckins(long userId, int page, int size) {
        requireUser(userId);
        int p = Math.max(page, 1);
        int s = Math.min(Math.max(size, 1), 100);
        int offset = (p - 1) * s;
        long total = checkinMapper.countByUserId(userId);
        List<Checkin> records = total == 0
                ? Collections.emptyList()
                : checkinMapper.selectPageByUserId(userId, offset, s);
        PageResult<Checkin> pr = new PageResult<>();
        pr.setRecords(records);
        pr.setTotal(total);
        return pr;
    }

    @Override
    public PageResult<Feedback> userFeedbacks(long userId, int page, int size) {
        requireUser(userId);
        int p = Math.max(page, 1);
        int s = Math.min(Math.max(size, 1), 100);
        int offset = (p - 1) * s;
        long total = feedbackMapper.countByUserId(userId);
        List<Feedback> records = total == 0
                ? Collections.emptyList()
                : feedbackMapper.selectPageByUserId(userId, offset, s);
        PageResult<Feedback> pr = new PageResult<>();
        pr.setRecords(records);
        pr.setTotal(total);
        return pr;
    }

    private void requireUser(long userId) {
        if (userMapper.findById(userId) == null) {
            throw new IllegalArgumentException("用户不存在");
        }
    }
}
