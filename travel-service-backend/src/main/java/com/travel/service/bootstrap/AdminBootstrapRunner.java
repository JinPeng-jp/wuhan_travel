package com.travel.service.bootstrap;

import com.travel.service.entity.AdminUser;
import com.travel.service.mapper.AdminUserMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@Order(10)
public class AdminBootstrapRunner implements ApplicationRunner {

    @Autowired
    private AdminUserMapper adminUserMapper;

    @Value("${admin.bootstrap.enabled:true}")
    private boolean bootstrapEnabled;

    @Value("${admin.bootstrap.username:admin}")
    private String bootstrapUsername;

    @Value("${admin.bootstrap.password:admin123}")
    private String bootstrapPassword;

    @Value("${admin.bootstrap.display-name:系统管理员}")
    private String bootstrapDisplayName;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Override
    public void run(ApplicationArguments args) {
        if (!bootstrapEnabled) {
            return;
        }
        if (adminUserMapper.countAll() > 0) {
            return;
        }
        AdminUser u = new AdminUser();
        u.setUsername(bootstrapUsername);
        u.setPasswordHash(passwordEncoder.encode(bootstrapPassword));
        u.setDisplayName(bootstrapDisplayName);
        u.setStatus(1);
        adminUserMapper.insert(u);
        System.out.println("[AdminBootstrap] 已创建默认管理员账号: " + bootstrapUsername + "（请登录后尽快修改密码）");
    }
}
