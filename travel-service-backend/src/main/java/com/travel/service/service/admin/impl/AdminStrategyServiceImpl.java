package com.travel.service.service.admin.impl;

import com.travel.service.entity.Strategy;
import com.travel.service.mapper.CommentMapper;
import com.travel.service.mapper.StrategyMapper;
import com.travel.service.service.admin.AdminAuditService;
import com.travel.service.service.admin.AdminStrategyService;
import com.travel.service.service.storage.AliyunOssStorageService;
import com.travel.service.util.MultipartImageFormat;
import com.travel.service.vo.admin.PageResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

@Service
public class AdminStrategyServiceImpl implements AdminStrategyService {

    @Autowired
    private StrategyMapper strategyMapper;

    @Autowired
    private CommentMapper commentMapper;

    @Autowired
    private AliyunOssStorageService ossStorageService;

    @Autowired
    private AdminAuditService adminAuditService;

    @Override
    public PageResult<Strategy> page(int page, int size, String keyword, String tag, Integer status) {
        int p = Math.max(page, 1);
        int s = Math.min(Math.max(size, 1), 100);
        int offset = (p - 1) * s;
        String kw = keyword != null && !keyword.isBlank() ? keyword.trim() : null;
        String t = tag != null && !tag.isBlank() ? tag.trim() : null;
        long total = strategyMapper.countPageAdmin(kw, t, status);
        List<Strategy> records = total == 0 ? Collections.emptyList()
                : strategyMapper.selectPageAdmin(kw, t, status, offset, s);
        PageResult<Strategy> pr = new PageResult<>();
        pr.setRecords(records);
        pr.setTotal(total);
        return pr;
    }

    @Override
    public Strategy getById(long id) {
        return strategyMapper.selectByIdAnyStatus(id);
    }

    @Override
    @Transactional
    public Strategy create(Strategy body, long adminUserId) {
        validate(body);
        if (body.getLikeCount() == null) {
            body.setLikeCount(0);
        }
        if (body.getStatus() == null) {
            body.setStatus(0);
        }
        if (body.getStatus() == 1 && body.getPublishedAt() == null) {
            body.setPublishedAt(LocalDateTime.now());
        }
        strategyMapper.insert(body);
        adminAuditService.log(adminUserId, "STRATEGY_CREATE", "strategy", body.getId(), "{}", null);
        return strategyMapper.selectByIdAnyStatus(body.getId());
    }

    @Override
    @Transactional
    public Strategy update(long id, Strategy body, long adminUserId) {
        Strategy existing = strategyMapper.selectByIdAnyStatus(id);
        if (existing == null) {
            throw new IllegalArgumentException("攻略不存在");
        }
        body.setId(id);
        validate(body);
        if (body.getLikeCount() == null) {
            body.setLikeCount(existing.getLikeCount());
        }
        if (body.getStatus() == null) {
            body.setStatus(existing.getStatus());
        }
        if (body.getCoverImage() == null) {
            body.setCoverImage(existing.getCoverImage());
        }
        if (body.getSummary() == null) {
            body.setSummary(existing.getSummary());
        }
        if (body.getContent() == null) {
            body.setContent(existing.getContent());
        }
        if (body.getAuthorName() == null) {
            body.setAuthorName(existing.getAuthorName());
        }
        if (body.getTag() == null) {
            body.setTag(existing.getTag());
        }
        if (body.getStatus() == 1 && body.getPublishedAt() == null && existing.getPublishedAt() == null) {
            body.setPublishedAt(LocalDateTime.now());
        } else if (body.getPublishedAt() == null) {
            body.setPublishedAt(existing.getPublishedAt());
        }
        strategyMapper.updateById(body);
        adminAuditService.log(adminUserId, "STRATEGY_UPDATE", "strategy", id, "{}", null);
        return strategyMapper.selectByIdAnyStatus(id);
    }

    @Override
    @Transactional
    public void updateStatus(long id, int status, long adminUserId) {
        Strategy existing = strategyMapper.selectByIdAnyStatus(id);
        if (existing == null) {
            throw new IllegalArgumentException("攻略不存在");
        }
        if (status != 0 && status != 1) {
            throw new IllegalArgumentException("status 只能为 0（草稿）或 1（发布）");
        }
        existing.setStatus(status);
        if (status == 1 && existing.getPublishedAt() == null) {
            existing.setPublishedAt(LocalDateTime.now());
        }
        strategyMapper.updateById(existing);
        adminAuditService.log(adminUserId, "STRATEGY_STATUS", "strategy", id, "{\"status\":" + status + "}", null);
    }

    @Override
    @Transactional
    public void delete(long id, long adminUserId) {
        Strategy existing = strategyMapper.selectByIdAnyStatus(id);
        if (existing == null) {
            throw new IllegalArgumentException("攻略不存在");
        }
        if (commentMapper.countByStrategyId(id) > 0) {
            throw new IllegalArgumentException("该攻略存在用户评论，禁止物理删除；可先下架为草稿");
        }
        strategyMapper.deleteById(id);
        adminAuditService.log(adminUserId, "STRATEGY_DELETE", "strategy", id, "{}", null);
    }

    @Override
    @Transactional
    public Strategy uploadCover(long id, MultipartFile file, long adminUserId) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("请选择图片文件");
        }
        if (file.getSize() > 10L * 1024 * 1024) {
            throw new IllegalArgumentException("图片大小不能超过 10MB");
        }
        Strategy existing = strategyMapper.selectByIdAnyStatus(id);
        if (existing == null) {
            throw new IllegalArgumentException("攻略不存在");
        }
        String ext = MultipartImageFormat.resolveExtension(file);
        String contentType = MultipartImageFormat.contentTypeFor(ext);
        byte[] body;
        try {
            body = file.getBytes();
        } catch (Exception e) {
            throw new IllegalArgumentException("读取上传文件失败：" + e.getMessage());
        }
        ossStorageService.uploadStrategyImage(id, body, ext, contentType);
        String url = ossStorageService.strategyImagePublicUrl(id, ext);
        existing.setCoverImage(url);
        strategyMapper.updateById(existing);
        adminAuditService.log(adminUserId, "STRATEGY_COVER_UPLOAD", "strategy", id, "{}", null);
        return strategyMapper.selectByIdAnyStatus(id);
    }

    private static void validate(Strategy s) {
        if (s.getTitle() == null || s.getTitle().isBlank()) {
            throw new IllegalArgumentException("标题不能为空");
        }
    }
}
