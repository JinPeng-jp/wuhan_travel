package com.travel.service.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.io.File;
import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Value("${upload.path:uploads/avatars}")
    private String uploadPath;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // 获取绝对路径
        String projectRoot = System.getProperty("user.dir");
        Path uploadDir = Paths.get(projectRoot, uploadPath);
        // 静态 URL 形如 /uploads/avatars/xxx.jpg，对应磁盘目录应为 {projectRoot}/uploads/...
        Path uploadsRoot = Paths.get(projectRoot, "uploads");
        
        // 确保目录存在
        File dir = uploadDir.toFile();
        if (!dir.exists()) {
            dir.mkdirs();
        }
        
        // 转换为 file URL 格式（使用正斜杠）
        String resourceLocation = "file:" + uploadsRoot.toString().replace("\\", "/") + "/";
        
        System.out.println("静态资源映射: /uploads/** -> " + resourceLocation);
        
        // 配置静态资源映射
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(resourceLocation);
    }
}
