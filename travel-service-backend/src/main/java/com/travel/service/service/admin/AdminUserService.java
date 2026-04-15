package com.travel.service.service.admin;

import com.travel.service.entity.Checkin;
import com.travel.service.entity.Comment;
import com.travel.service.entity.Favorite;
import com.travel.service.entity.Feedback;
import com.travel.service.vo.admin.AdminUserDetailVO;
import com.travel.service.vo.admin.AdminUserRowVO;
import com.travel.service.vo.admin.PageResult;

public interface AdminUserService {

    PageResult<AdminUserRowVO> page(int page, int size, String keyword, String openid,
                                  String createTimeFrom, String createTimeTo);

    AdminUserDetailVO detail(long id);

    void updateStatus(long id, int status, String banReason, java.time.LocalDateTime banUntil,
                      long adminUserId, String clientIp);

    PageResult<Comment> userComments(long userId, int page, int size);

    PageResult<Favorite> userFavorites(long userId, int page, int size);

    PageResult<Checkin> userCheckins(long userId, int page, int size);

    PageResult<Feedback> userFeedbacks(long userId, int page, int size);
}
