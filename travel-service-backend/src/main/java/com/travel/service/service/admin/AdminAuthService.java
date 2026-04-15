package com.travel.service.service.admin;

import com.travel.service.entity.AdminUser;
import com.travel.service.vo.admin.AdminLoginResponseVO;
import com.travel.service.vo.admin.AdminProfileVO;

public interface AdminAuthService {

    AdminLoginResponseVO login(String username, String password);

    AdminProfileVO profile(long adminUserId);
}
