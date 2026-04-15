package com.travel.service.service.admin.impl;

import com.travel.service.entity.AdminAuditLog;
import com.travel.service.entity.ScenicSpot;
import com.travel.service.mapper.AdminAuditLogMapper;
import com.travel.service.mapper.CheckinMapper;
import com.travel.service.mapper.CommentMapper;
import com.travel.service.mapper.FavoriteMapper;
import com.travel.service.mapper.ScenicSpotMapper;
import com.travel.service.service.admin.AdminScenicService;
import com.travel.service.service.storage.AliyunOssStorageService;
import com.travel.service.util.MultipartImageFormat;
import com.travel.service.util.OpenidMaskUtil;
import com.travel.service.vo.admin.PageResult;
import com.travel.service.vo.admin.ScenicActionUserVO;
import com.travel.service.vo.admin.ScenicUserActionJoinRow;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminScenicServiceImpl implements AdminScenicService {

    @Autowired
    private ScenicSpotMapper scenicSpotMapper;

    @Autowired
    private FavoriteMapper favoriteMapper;

    @Autowired
    private CommentMapper commentMapper;

    @Autowired
    private CheckinMapper checkinMapper;

    @Autowired
    private AdminAuditLogMapper adminAuditLogMapper;

    @Autowired
    private AliyunOssStorageService ossStorageService;

    @Override
    public PageResult<ScenicSpot> page(int page, int size, String keyword, Integer isHot, Integer status) {
        int p = Math.max(page, 1);
        int s = Math.min(Math.max(size, 1), 100);
        int offset = (p - 1) * s;
        String kw = keyword != null && !keyword.isBlank() ? keyword.trim() : null;
        long total = scenicSpotMapper.countPageAdmin(kw, isHot, status);
        List<ScenicSpot> records = total == 0
                ? Collections.emptyList()
                : scenicSpotMapper.selectPageAdmin(kw, isHot, status, offset, s);
        PageResult<ScenicSpot> pr = new PageResult<>();
        pr.setRecords(records);
        pr.setTotal(total);
        return pr;
    }

    @Override
    public ScenicSpot getById(long id) {
        return scenicSpotMapper.findByIdForAdmin(id);
    }

    @Override
    public PageResult<ScenicActionUserVO> pageFavoriteUsers(long scenicId, int page, int size) {
        requireScenic(scenicId);
        int p = Math.max(page, 1);
        int s = Math.min(Math.max(size, 1), 100);
        int offset = (p - 1) * s;
        long total = favoriteMapper.countByScenicId(scenicId);
        List<ScenicUserActionJoinRow> rows = total == 0
                ? Collections.emptyList()
                : favoriteMapper.selectFavoriteUsersPageByScenicId(scenicId, offset, s);
        return toUserPage(total, rows);
    }

    @Override
    public PageResult<ScenicActionUserVO> pageCheckinUsers(long scenicId, int page, int size) {
        requireScenic(scenicId);
        int p = Math.max(page, 1);
        int s = Math.min(Math.max(size, 1), 100);
        int offset = (p - 1) * s;
        long total = checkinMapper.countByScenicId(scenicId);
        List<ScenicUserActionJoinRow> rows = total == 0
                ? Collections.emptyList()
                : checkinMapper.selectCheckinUsersPageByScenicId(scenicId, offset, s);
        return toUserPage(total, rows);
    }

    private void requireScenic(long scenicId) {
        if (scenicSpotMapper.findByIdForAdmin(scenicId) == null) {
            throw new IllegalArgumentException("景点不存在");
        }
    }

    private static PageResult<ScenicActionUserVO> toUserPage(long total, List<ScenicUserActionJoinRow> rows) {
        List<ScenicActionUserVO> records = rows.stream().map(AdminScenicServiceImpl::toActionUserVo).collect(Collectors.toList());
        PageResult<ScenicActionUserVO> pr = new PageResult<>();
        pr.setRecords(records);
        pr.setTotal(total);
        return pr;
    }

    private static ScenicActionUserVO toActionUserVo(ScenicUserActionJoinRow r) {
        ScenicActionUserVO v = new ScenicActionUserVO();
        v.setUserId(r.getUserId());
        v.setNickname(r.getNickname());
        v.setOpenidMasked(OpenidMaskUtil.mask(r.getOpenid()));
        v.setCreateTime(r.getCreateTime());
        return v;
    }

    @Override
    @Transactional
    public ScenicSpot create(ScenicSpot spot, long adminUserId) {
        validateRequired(spot);
        if (spot.getIsHot() == null) {
            spot.setIsHot(0);
        }
        if (spot.getStatus() == null) {
            spot.setStatus(1);
        }
        if (spot.getSortWeight() == null) {
            spot.setSortWeight(0);
        }
        spot.setUpdatedAt(LocalDateTime.now());
        spot.setUpdatedBy(adminUserId);
        scenicSpotMapper.insert(spot);
        audit(adminUserId, "SCENIC_CREATE", "scenic", spot.getId(), "{\"name\":\"" + escapeJson(spot.getName()) + "\"}");
        return scenicSpotMapper.findByIdForAdmin(spot.getId());
    }

    @Override
    @Transactional
    public ScenicSpot update(long id, ScenicSpot spot, long adminUserId) {
        ScenicSpot existing = scenicSpotMapper.findByIdForAdmin(id);
        if (existing == null) {
            throw new IllegalArgumentException("景点不存在");
        }
        validateRequired(spot);
        spot.setId(id);
        if (spot.getIsHot() == null) {
            spot.setIsHot(existing.getIsHot());
        }
        if (spot.getStatus() == null) {
            spot.setStatus(existing.getStatus());
        }
        if (spot.getSortWeight() == null) {
            spot.setSortWeight(existing.getSortWeight());
        }
        spot.setUpdatedAt(LocalDateTime.now());
        spot.setUpdatedBy(adminUserId);
        scenicSpotMapper.updateById(spot);
        audit(adminUserId, "SCENIC_UPDATE", "scenic", id, "{}");
        return scenicSpotMapper.findByIdForAdmin(id);
    }

    @Override
    @Transactional
    public void updateStatus(long id, int status, long adminUserId) {
        ScenicSpot existing = scenicSpotMapper.findByIdForAdmin(id);
        if (existing == null) {
            throw new IllegalArgumentException("景点不存在");
        }
        if (status != 0 && status != 1) {
            throw new IllegalArgumentException("status 只能为 0 或 1");
        }
        existing.setStatus(status);
        existing.setUpdatedAt(LocalDateTime.now());
        existing.setUpdatedBy(adminUserId);
        scenicSpotMapper.updateById(existing);
        audit(adminUserId, "SCENIC_STATUS", "scenic", id, "{\"status\":" + status + "}");
    }

    @Override
    @Transactional
    public void updateHot(long id, int isHot, long adminUserId) {
        ScenicSpot existing = scenicSpotMapper.findByIdForAdmin(id);
        if (existing == null) {
            throw new IllegalArgumentException("景点不存在");
        }
        if (isHot != 0 && isHot != 1) {
            throw new IllegalArgumentException("isHot 只能为 0 或 1");
        }
        existing.setIsHot(isHot);
        existing.setUpdatedAt(LocalDateTime.now());
        existing.setUpdatedBy(adminUserId);
        scenicSpotMapper.updateById(existing);
        audit(adminUserId, "SCENIC_HOT", "scenic", id, "{\"isHot\":" + isHot + "}");
    }

    @Override
    @Transactional
    public ScenicSpot uploadScenicImage(long id, int slot, MultipartFile file, long adminUserId) {
        if (slot != 1 && slot != 2) {
            throw new IllegalArgumentException("图片序号只能为 1 或 2");
        }
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("请选择图片文件");
        }
        if (file.getSize() > 10L * 1024 * 1024) {
            throw new IllegalArgumentException("图片大小不能超过 10MB");
        }
        ScenicSpot existing = scenicSpotMapper.findByIdForAdmin(id);
        if (existing == null) {
            throw new IllegalArgumentException("景点不存在");
        }
        String ext = MultipartImageFormat.resolveExtension(file);
        String contentType = MultipartImageFormat.contentTypeFor(ext);
        byte[] body;
        try {
            body = file.getBytes();
        } catch (Exception e) {
            throw new IllegalArgumentException("读取上传文件失败：" + e.getMessage());
        }
        ossStorageService.uploadScenicImage(id, slot, body, ext, contentType);
        String url = ossStorageService.scenicImagePublicUrl(id, slot, ext);
        String merged = mergeCoverImageSlot(existing.getCoverImages(), slot, url);
        existing.setCoverImages(merged);
        existing.setUpdatedAt(LocalDateTime.now());
        existing.setUpdatedBy(adminUserId);
        scenicSpotMapper.updateById(existing);
        audit(adminUserId, "SCENIC_IMAGE_UPLOAD", "scenic", id, "{\"slot\":" + slot + "}");
        return scenicSpotMapper.findByIdForAdmin(id);
    }

    private static String mergeCoverImageSlot(String coverImages, int slot, String newUrl) {
        String[] slots = parseTwoImageSlots(coverImages);
        slots[slot - 1] = newUrl;
        return joinTwoImageSlots(slots[0], slots[1]);
    }

    private static String[] parseTwoImageSlots(String coverImages) {
        String[] out = {"", ""};
        if (coverImages == null || coverImages.isBlank()) {
            return out;
        }
        String[] parts = coverImages.split(",", -1);
        if (parts.length >= 1) {
            out[0] = parts[0].trim();
        }
        if (parts.length >= 2) {
            out[1] = parts[1].trim();
        }
        return out;
    }

    private static String joinTwoImageSlots(String first, String second) {
        String s0 = first == null ? "" : first.trim();
        String s1 = second == null ? "" : second.trim();
        if (s0.isEmpty() && s1.isEmpty()) {
            return "";
        }
        if (s0.isEmpty()) {
            return s1;
        }
        if (s1.isEmpty()) {
            return s0;
        }
        return s0 + "," + s1;
    }

    @Override
    @Transactional
    public void delete(long id, long adminUserId) {
        ScenicSpot existing = scenicSpotMapper.findByIdForAdmin(id);
        if (existing == null) {
            throw new IllegalArgumentException("景点不存在");
        }
        int refs = favoriteMapper.countByScenicId(id) + commentMapper.countByScenicId(id) + checkinMapper.countByScenicId(id);
        if (refs > 0) {
            throw new IllegalArgumentException("该景点存在用户收藏/评论/打卡记录，禁止物理删除，请先下架（status=0）");
        }
        scenicSpotMapper.deleteById(id);
        audit(adminUserId, "SCENIC_DELETE", "scenic", id, "{\"name\":\"" + escapeJson(existing.getName()) + "\"}");
    }

    private static void validateRequired(ScenicSpot spot) {
        if (spot.getName() == null || spot.getName().isBlank()) {
            throw new IllegalArgumentException("名称不能为空");
        }
        if (spot.getLocation() == null || spot.getLocation().isBlank()) {
            throw new IllegalArgumentException("详细地址不能为空");
        }
    }

    private void audit(long adminUserId, String action, String resourceType, Long resourceId, String detailJson) {
        AdminAuditLog log = new AdminAuditLog();
        log.setAdminUserId(adminUserId);
        log.setAction(action);
        log.setResourceType(resourceType);
        log.setResourceId(resourceId);
        log.setDetailJson(detailJson);
        adminAuditLogMapper.insert(log);
    }

    private static String escapeJson(String s) {
        if (s == null) {
            return "";
        }
        return s.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
