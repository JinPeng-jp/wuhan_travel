package com.travel.service.util;

import org.springframework.web.multipart.MultipartFile;

/**
 * 管理端上传图片：根据 Content-Type / 文件名解析后缀与 Content-Type。
 */
public final class MultipartImageFormat {

    private MultipartImageFormat() {
    }

    public static String resolveExtension(MultipartFile file) {
        String ct = file.getContentType();
        if (ct != null) {
            String c = ct.toLowerCase();
            if (c.contains("png")) {
                return ".png";
            }
            if (c.contains("webp")) {
                return ".webp";
            }
            if (c.contains("jpeg") || c.contains("jpg")) {
                return ".jpg";
            }
        }
        String fn = file.getOriginalFilename();
        if (fn != null) {
            String l = fn.toLowerCase();
            if (l.endsWith(".png")) {
                return ".png";
            }
            if (l.endsWith(".webp")) {
                return ".webp";
            }
            if (l.endsWith(".jpg") || l.endsWith(".jpeg")) {
                return ".jpg";
            }
        }
        throw new IllegalArgumentException("仅支持 JPG、JPEG、PNG、WEBP 图片");
    }

    public static String contentTypeFor(String ext) {
        return switch (ext) {
            case ".png" -> "image/png";
            case ".webp" -> "image/webp";
            default -> "image/jpeg";
        };
    }
}
