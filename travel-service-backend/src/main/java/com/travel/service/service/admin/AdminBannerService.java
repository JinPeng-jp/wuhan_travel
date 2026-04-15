package com.travel.service.service.admin;

import com.travel.service.entity.Banner;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface AdminBannerService {

    List<Banner> listAll();

    Banner getById(long id);

    Banner create(Banner banner, long adminUserId, String clientIp);

    Banner update(long id, Banner banner, long adminUserId, String clientIp);

    void delete(long id, long adminUserId, String clientIp);

    /**
     * 上传轮播图到 OSS，对象键为 figure/banner_{id}.{jpg|png|webp}，并更新数据库中的 imageUrl。
     */
    Banner uploadBannerImage(long id, MultipartFile file, long adminUserId, String clientIp);
}
