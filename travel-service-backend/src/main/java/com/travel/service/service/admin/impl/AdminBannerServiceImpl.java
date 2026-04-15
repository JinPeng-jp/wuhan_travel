package com.travel.service.service.admin.impl;

import com.travel.service.entity.Banner;
import com.travel.service.entity.ScenicSpot;
import com.travel.service.mapper.BannerMapper;
import com.travel.service.mapper.ScenicSpotMapper;
import com.travel.service.service.admin.AdminAuditService;
import com.travel.service.service.admin.AdminBannerService;
import com.travel.service.service.storage.AliyunOssStorageService;
import com.travel.service.util.MultipartImageFormat;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
public class AdminBannerServiceImpl implements AdminBannerService {

    @Autowired
    private BannerMapper bannerMapper;

    @Autowired
    private ScenicSpotMapper scenicSpotMapper;

    @Autowired
    private AdminAuditService adminAuditService;

    @Autowired
    private AliyunOssStorageService ossStorageService;

    @Override
    public List<Banner> listAll() {
        return bannerMapper.findAll();
    }

    @Override
    public Banner getById(long id) {
        return bannerMapper.findById(id);
    }

    @Override
    @Transactional
    public Banner create(Banner banner, long adminUserId, String clientIp) {
        validateLinkForSave(banner);
        if (banner.getLinkType() == null) {
            banner.setLinkType(1);
        }
        banner.setImageUrl("");
        bannerMapper.insert(banner);
        adminAuditService.log(adminUserId, "BANNER_CREATE", "banner", banner.getId(), "{}", clientIp);
        return bannerMapper.findById(banner.getId());
    }

    @Override
    @Transactional
    public Banner update(long id, Banner banner, long adminUserId, String clientIp) {
        Banner existing = bannerMapper.findById(id);
        if (existing == null) {
            throw new IllegalArgumentException("Banner 不存在");
        }
        banner.setId(id);
        validateForUpdate(banner);
        bannerMapper.updateById(banner);
        adminAuditService.log(adminUserId, "BANNER_UPDATE", "banner", id, "{}", clientIp);
        return bannerMapper.findById(id);
    }

    @Override
    @Transactional
    public void delete(long id, long adminUserId, String clientIp) {
        if (bannerMapper.findById(id) == null) {
            throw new IllegalArgumentException("Banner 不存在");
        }
        bannerMapper.deleteById(id);
        adminAuditService.log(adminUserId, "BANNER_DELETE", "banner", id, "{}", clientIp);
    }

    @Override
    @Transactional
    public Banner uploadBannerImage(long id, MultipartFile file, long adminUserId, String clientIp) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("请选择图片文件");
        }
        if (file.getSize() > 10L * 1024 * 1024) {
            throw new IllegalArgumentException("图片大小不能超过 10MB");
        }
        Banner existing = bannerMapper.findById(id);
        if (existing == null) {
            throw new IllegalArgumentException("Banner 不存在");
        }
        String ext = MultipartImageFormat.resolveExtension(file);
        String contentType = MultipartImageFormat.contentTypeFor(ext);
        byte[] body;
        try {
            body = file.getBytes();
        } catch (Exception e) {
            throw new IllegalArgumentException("读取上传文件失败：" + e.getMessage());
        }
        ossStorageService.uploadBanner(id, body, ext, contentType);
        existing.setImageUrl(ossStorageService.bannerPublicUrl(id, ext));
        bannerMapper.updateById(existing);
        adminAuditService.log(adminUserId, "BANNER_IMAGE_UPLOAD", "banner", id, "{}", clientIp);
        return bannerMapper.findById(id);
    }

    private void validateForUpdate(Banner b) {
        validateLinkForSave(b);
        if (b.getImageUrl() == null || b.getImageUrl().isBlank()) {
            throw new IllegalArgumentException("图片地址不能为空");
        }
    }

    private void validateLinkForSave(Banner b) {
        if (b.getLinkType() == null) {
            b.setLinkType(1);
        }
        if (b.getLinkType() == 1) {
            if (b.getLinkId() == null) {
                throw new IllegalArgumentException("请选择跳转景点");
            }
            ScenicSpot s = scenicSpotMapper.findByIdForAdmin(b.getLinkId());
            if (s == null) {
                throw new IllegalArgumentException("关联景点不存在");
            }
        }
    }
}
