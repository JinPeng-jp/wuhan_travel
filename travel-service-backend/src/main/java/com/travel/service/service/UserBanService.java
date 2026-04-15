package com.travel.service.service;

import com.travel.service.entity.User;
import com.travel.service.mapper.UserMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class UserBanService {

    @Autowired
    private UserMapper userMapper;

    /**
     * @return null 表示可写；否则为错误码与文案
     */
    public WriteBlock checkWriteAllowed(Long userId) {
        if (userId == null) {
            return null;
        }
        User u = userMapper.findById(userId);
        if (u == null) {
            return new WriteBlock(404, "用户不存在");
        }
        if (u.getStatus() != null && u.getStatus() == 0) {
            return new WriteBlock(403, "账号已被限制，暂无法使用该功能");
        }
        return null;
    }

    public record WriteBlock(int code, String message) {}
}
