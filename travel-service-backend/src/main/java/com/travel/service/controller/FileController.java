package com.travel.service.controller;

import com.travel.service.vo.Result;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class FileController {

    @Value("${upload.path:uploads/avatars}")
    private String uploadPath;

    @PostMapping("/user/upload-avatar")
    public Result<String> uploadAvatar(
            @RequestParam("avatar") MultipartFile file,
            @RequestParam("userId") Long userId) {
        
        if (file.isEmpty()) {
            return Result.error("上传文件为空");
        }

        try {
            // 生成唯一文件名
            String originalFilename = file.getOriginalFilename();
            String extension = ".jpg";
            if (originalFilename != null && originalFilename.contains(".")) {
                extension = originalFilename.substring(originalFilename.lastIndexOf("."));
            }
            String newFilename = "avatar_" + userId + "_" + UUID.randomUUID().toString().substring(0, 8) + extension;

            // 头像始终保存到本地，返回 /uploads/avatars/... 由前端拼 API 域名访问
            String projectRoot = System.getProperty("user.dir");
            
            // 创建上传目录（使用绝对路径）
            Path uploadDir = Paths.get(projectRoot, uploadPath);
            System.out.println("上传目录: " + uploadDir.toAbsolutePath());
            
            if (!Files.exists(uploadDir)) {
                Files.createDirectories(uploadDir);
                System.out.println("创建目录成功");
            }

            // 保存文件
            Path filePath = uploadDir.resolve(newFilename);
            System.out.println("保存文件到: " + filePath.toAbsolutePath());
            
            file.transferTo(filePath.toFile());
            
            // 验证文件是否真的保存了
            if (!filePath.toFile().exists()) {
                return Result.error("文件保存失败");
            }

            // 返回相对路径（前端通过这个路径访问）
            String fileUrl = "/uploads/avatars/" + newFilename;
            System.out.println("文件访问URL: " + fileUrl);
            
            return Result.success(fileUrl);

        } catch (IOException e) {
            e.printStackTrace();
            return Result.error("文件上传失败: " + e.getMessage());
        }
    }
}
