package com.travel.service.controller.admin;

import com.travel.service.admin.AdminConstants;
import com.travel.service.service.admin.AdminAuthService;
import com.travel.service.vo.Result;
import com.travel.service.vo.admin.AdminProfileVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class AdminAccountController {

    @Autowired
    private AdminAuthService adminAuthService;

    @GetMapping("/me")
    public Result<AdminProfileVO> me(@RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId) {
        try {
            return Result.success(adminAuthService.profile(adminUserId));
        } catch (IllegalArgumentException e) {
            return Result.error(404, e.getMessage());
        }
    }
}
