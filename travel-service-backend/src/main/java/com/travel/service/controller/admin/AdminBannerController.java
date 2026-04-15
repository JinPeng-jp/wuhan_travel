package com.travel.service.controller.admin;

import com.travel.service.admin.AdminConstants;
import com.travel.service.entity.Banner;
import com.travel.service.service.admin.AdminBannerService;
import com.travel.service.vo.Result;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/admin/banner")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class AdminBannerController {

    @Autowired
    private AdminBannerService adminBannerService;

    @GetMapping("/list")
    public Result<List<Banner>> list() {
        return Result.success(adminBannerService.listAll());
    }

    @GetMapping("/{id}")
    public Result<Banner> detail(@PathVariable Long id) {
        Banner b = adminBannerService.getById(id);
        if (b == null) {
            return Result.error(404, "Banner 不存在");
        }
        return Result.success(b);
    }

    @PostMapping
    public Result<Banner> create(@RequestBody Banner body,
                                 @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                 HttpServletRequest request) {
        try {
            return Result.success(adminBannerService.create(body, adminUserId, request.getRemoteAddr()));
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public Result<Banner> update(@PathVariable Long id, @RequestBody Banner body,
                                 @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                 HttpServletRequest request) {
        try {
            return Result.success(adminBannerService.update(id, body, adminUserId, request.getRemoteAddr()));
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id,
                                 @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                 HttpServletRequest request) {
        try {
            adminBannerService.delete(id, adminUserId, request.getRemoteAddr());
            return Result.success("ok");
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PostMapping(value = "/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Result<Banner> uploadImage(@PathVariable Long id,
                                      @RequestParam("file") MultipartFile file,
                                      @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                      HttpServletRequest request) {
        try {
            return Result.success(adminBannerService.uploadBannerImage(id, file, adminUserId, request.getRemoteAddr()));
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }
}
