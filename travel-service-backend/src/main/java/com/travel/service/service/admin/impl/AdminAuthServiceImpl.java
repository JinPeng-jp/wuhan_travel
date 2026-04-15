package com.travel.service.service.admin.impl;

import com.travel.service.admin.JwtService;
import com.travel.service.entity.AdminUser;
import com.travel.service.mapper.AdminUserMapper;
import com.travel.service.service.admin.AdminAuthService;
import com.travel.service.vo.admin.AdminLoginResponseVO;
import com.travel.service.vo.admin.AdminProfileVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class AdminAuthServiceImpl implements AdminAuthService {

    @Autowired
    private AdminUserMapper adminUserMapper;

    @Autowired
    private JwtService jwtService;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Override
    public AdminLoginResponseVO login(String username, String password) {
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("用户名不能为空");
        }
        if (password == null || password.isEmpty()) {
            throw new IllegalArgumentException("密码不能为空");
        }
        AdminUser user = adminUserMapper.findByUsername(username.trim());
        if (user == null || user.getStatus() == null || user.getStatus() != 1) {
            throw new IllegalArgumentException("用户名或密码错误");
        }
        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new IllegalArgumentException("用户名或密码错误");
        }
        AdminUser patch = new AdminUser();
        patch.setId(user.getId());
        patch.setLastLoginAt(LocalDateTime.now());
        adminUserMapper.update(patch);

        AdminLoginResponseVO vo = new AdminLoginResponseVO();
        vo.setAccessToken(jwtService.createToken(user.getId(), user.getUsername()));
        vo.setExpiresIn(jwtService.getExpireSeconds());
        vo.setAdmin(toProfile(user));
        return vo;
    }

    @Override
    public AdminProfileVO profile(long adminUserId) {
        AdminUser user = adminUserMapper.findById(adminUserId);
        if (user == null || user.getStatus() == null || user.getStatus() != 1) {
            throw new IllegalArgumentException("用户不存在或已禁用");
        }
        return toProfile(user);
    }

    private static AdminProfileVO toProfile(AdminUser user) {
        AdminProfileVO p = new AdminProfileVO();
        p.setId(user.getId());
        p.setUsername(user.getUsername());
        p.setDisplayName(user.getDisplayName());
        return p;
    }
}
