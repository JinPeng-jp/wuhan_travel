package com.travel.service.service.admin.impl;

import com.travel.service.entity.Banner;
import com.travel.service.entity.ScenicSpot;
import com.travel.service.mapper.BannerMapper;
import com.travel.service.mapper.ScenicSpotMapper;
import com.travel.service.service.admin.AdminAuditService;
import com.travel.service.service.admin.AdminBannerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminBannerServiceImpl implements AdminBannerService {

    @Autowired
    private BannerMapper bannerMapper;

    @Autowired
    private ScenicSpotMapper scenicSpotMapper;

    @Autowired
    private AdminAuditService adminAuditService;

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
        validate(banner);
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
        validate(banner);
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

    private void validate(Banner b) {
        if (b.getImageUrl() == null || b.getImageUrl().isBlank()) {
            throw new IllegalArgumentException("图片地址不能为空");
        }
        if (b.getLinkType() == null) {
            b.setLinkType(1);
        }
        if (b.getLinkType() == 1 && b.getLinkId() != null) {
            ScenicSpot s = scenicSpotMapper.findById(b.getLinkId());
            if (s == null) {
                throw new IllegalArgumentException("关联景点不存在或未上架");
            }
        }
    }
}
