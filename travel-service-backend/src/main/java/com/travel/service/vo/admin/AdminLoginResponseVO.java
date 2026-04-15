package com.travel.service.vo.admin;

import lombok.Data;

@Data
public class AdminLoginResponseVO {
    private String accessToken;
    private long expiresIn;
    private AdminProfileVO admin;
}
