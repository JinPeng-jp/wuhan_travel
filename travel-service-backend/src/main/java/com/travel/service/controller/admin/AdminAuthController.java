package com.travel.service.controller.admin;

import com.travel.service.service.admin.AdminAuthService;
import com.travel.service.vo.Result;
import com.travel.service.vo.admin.AdminLoginResponseVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/auth")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class AdminAuthController {

    @Autowired
    private AdminAuthService adminAuthService;

    @PostMapping("/login")
    public Result<AdminLoginResponseVO> login(@RequestBody LoginBody body) {
        try {
            return Result.success(adminAuthService.login(body.getUsername(), body.getPassword()));
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    public static class LoginBody {
        private String username;
        private String password;

        public String getUsername() {
            return username;
        }

        public void setUsername(String username) {
            this.username = username;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }
    }
}
