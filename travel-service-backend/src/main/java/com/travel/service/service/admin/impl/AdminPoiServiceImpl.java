package com.travel.service.service.admin.impl;

import com.travel.service.entity.PoiCategory;
import com.travel.service.entity.PoiSpot;
import com.travel.service.mapper.CheckinMapper;
import com.travel.service.mapper.CommentMapper;
import com.travel.service.mapper.FavoriteMapper;
import com.travel.service.mapper.PoiCategoryMapper;
import com.travel.service.mapper.PoiSpotMapper;
import com.travel.service.mapper.PoiSpotTagMapper;
import com.travel.service.service.admin.AdminAuditService;
import com.travel.service.service.admin.AdminPoiService;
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
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminPoiServiceImpl implements AdminPoiService {

    @Autowired
    private PoiSpotMapper poiSpotMapper;

    @Autowired
    private PoiSpotTagMapper poiSpotTagMapper;

    @Autowired
    private PoiCategoryMapper poiCategoryMapper;

    @Autowired
    private FavoriteMapper favoriteMapper;

    @Autowired
    private CommentMapper commentMapper;

    @Autowired
    private CheckinMapper checkinMapper;

    @Autowired
    private AliyunOssStorageService ossStorageService;

    @Autowired
    private AdminAuditService adminAuditService;

    @Override
    public PageResult<PoiSpot> page(int page, int size, String tagCode, String keyword, Integer status, Integer isHot) {
        String tag = tagCode != null && !tagCode.isBlank() ? tagCode.trim().toUpperCase() : null;
        int p = Math.max(page, 1);
        int s = Math.min(Math.max(size, 1), 100);
        int offset = (p - 1) * s;
        String kw = keyword != null && !keyword.isBlank() ? keyword.trim() : null;
        long total = poiSpotMapper.countPageAdmin(tag, kw, status, isHot);
        List<PoiSpot> records = total == 0 ? List.of()
                : poiSpotMapper.selectPageAdmin(tag, kw, status, isHot, offset, s);
        PageResult<PoiSpot> pr = new PageResult<>();
        pr.setRecords(records);
        pr.setTotal(total);
        return pr;
    }

    @Override
    public PoiSpot getById(long id) {
        PoiSpot p = poiSpotMapper.findByIdForAdmin(id);
        if (p != null) {
            p.setTagCodes(poiSpotTagMapper.selectTagCodesByPoiId(id));
        }
        return p;
    }

    @Override
    @Transactional
    public PoiSpot create(PoiSpot body, long adminUserId) {
        List<String> tags = resolveTagCodesForWrite(body, true);
        Long catId = pickPrimaryCategoryId(tags);
        validateRequired(body, catId);
        body.setCategoryId(catId);
        if (body.getIsHot() == null) {
            body.setIsHot(0);
        }
        if (body.getStatus() == null) {
            body.setStatus(1);
        }
        if (body.getSortWeight() == null) {
            body.setSortWeight(0);
        }
        body.setUpdatedAt(LocalDateTime.now());
        body.setUpdatedBy(adminUserId);
        poiSpotMapper.insert(body);
        replaceTags(body.getId(), tags);
        adminAuditService.log(adminUserId, "POI_CREATE", "poi", body.getId(), "{}", null);
        return getById(body.getId());
    }

    @Override
    @Transactional
    public PoiSpot update(long id, PoiSpot body, long adminUserId) {
        PoiSpot existing = poiSpotMapper.findByIdForAdmin(id);
        if (existing == null) {
            throw new IllegalArgumentException("POI 不存在");
        }
        List<String> tags = body.getTagCodes() != null && !body.getTagCodes().isEmpty()
                ? normalizeTagCodes(body.getTagCodes())
                : poiSpotTagMapper.selectTagCodesByPoiId(id);
        if (tags.isEmpty()) {
            throw new IllegalArgumentException("至少选择一个标签");
        }
        Long catId = pickPrimaryCategoryId(tags);
        validateRequired(body, catId);
        body.setId(id);
        body.setCategoryId(catId);
        if (body.getCoverImages() == null) {
            body.setCoverImages(existing.getCoverImages());
        }
        if (body.getShortAddress() == null) {
            body.setShortAddress(existing.getShortAddress());
        }
        if (body.getShortIntro() == null) {
            body.setShortIntro(existing.getShortIntro());
        }
        if (body.getDescription() == null) {
            body.setDescription(existing.getDescription());
        }
        if (body.getLatitude() == null) {
            body.setLatitude(existing.getLatitude());
        }
        if (body.getLongitude() == null) {
            body.setLongitude(existing.getLongitude());
        }
        if (body.getPriceAmount() == null) {
            body.setPriceAmount(existing.getPriceAmount());
        }
        if (body.getPriceLabel() == null) {
            body.setPriceLabel(existing.getPriceLabel());
        }
        if (body.getPlayTime() == null) {
            body.setPlayTime(existing.getPlayTime());
        }
        if (body.getRatingAvg() == null) {
            body.setRatingAvg(existing.getRatingAvg());
        }
        if (body.getIsHot() == null) {
            body.setIsHot(existing.getIsHot());
        }
        if (body.getStatus() == null) {
            body.setStatus(existing.getStatus());
        }
        if (body.getSortWeight() == null) {
            body.setSortWeight(existing.getSortWeight());
        }
        body.setLegacyScenicId(body.getLegacyScenicId() != null ? body.getLegacyScenicId() : existing.getLegacyScenicId());
        body.setUpdatedAt(LocalDateTime.now());
        body.setUpdatedBy(adminUserId);
        poiSpotMapper.updateById(body);
        replaceTags(id, tags);
        adminAuditService.log(adminUserId, "POI_UPDATE", "poi", id, "{}", null);
        return getById(id);
    }

    @Override
    @Transactional
    public void updateStatus(long id, int status, long adminUserId) {
        PoiSpot existing = poiSpotMapper.findByIdForAdmin(id);
        if (existing == null) {
            throw new IllegalArgumentException("POI 不存在");
        }
        if (status != 0 && status != 1) {
            throw new IllegalArgumentException("status 只能为 0 或 1");
        }
        existing.setStatus(status);
        existing.setUpdatedAt(LocalDateTime.now());
        existing.setUpdatedBy(adminUserId);
        poiSpotMapper.updateById(existing);
        adminAuditService.log(adminUserId, "POI_STATUS", "poi", id, "{\"status\":" + status + "}", null);
    }

    @Override
    @Transactional
    public void updateHot(long id, int isHot, long adminUserId) {
        PoiSpot existing = poiSpotMapper.findByIdForAdmin(id);
        if (existing == null) {
            throw new IllegalArgumentException("POI 不存在");
        }
        if (isHot != 0 && isHot != 1) {
            throw new IllegalArgumentException("isHot 只能为 0 或 1");
        }
        existing.setIsHot(isHot);
        existing.setUpdatedAt(LocalDateTime.now());
        existing.setUpdatedBy(adminUserId);
        poiSpotMapper.updateById(existing);
        adminAuditService.log(adminUserId, "POI_HOT", "poi", id, "{\"isHot\":" + isHot + "}", null);
    }

    @Override
    @Transactional
    public PoiSpot uploadImage(long id, int slot, MultipartFile file, long adminUserId) {
        if (slot != 1 && slot != 2) {
            throw new IllegalArgumentException("图片序号只能为 1 或 2");
        }
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("请选择图片文件");
        }
        if (file.getSize() > 10L * 1024 * 1024) {
            throw new IllegalArgumentException("图片大小不能超过 10MB");
        }
        PoiSpot existing = poiSpotMapper.findByIdForAdmin(id);
        if (existing == null) {
            throw new IllegalArgumentException("POI 不存在");
        }
        String ext = MultipartImageFormat.resolveExtension(file);
        String contentType = MultipartImageFormat.contentTypeFor(ext);
        byte[] body;
        try {
            body = file.getBytes();
        } catch (Exception e) {
            throw new IllegalArgumentException("读取上传文件失败：" + e.getMessage());
        }
        ossStorageService.uploadPoiImage(id, slot, body, ext, contentType);
        String url = ossStorageService.poiImagePublicUrl(id, slot, ext);
        String merged = mergeCoverImageSlot(existing.getCoverImages(), slot, url);
        existing.setCoverImages(merged);
        existing.setUpdatedAt(LocalDateTime.now());
        existing.setUpdatedBy(adminUserId);
        poiSpotMapper.updateById(existing);
        adminAuditService.log(adminUserId, "POI_IMAGE_UPLOAD", "poi", id, "{\"slot\":" + slot + "}", null);
        return getById(id);
    }

    @Override
    @Transactional
    public void delete(long id, long adminUserId) {
        PoiSpot existing = poiSpotMapper.findByIdForAdmin(id);
        if (existing == null) {
            throw new IllegalArgumentException("POI 不存在");
        }
        int refs = favoriteMapper.countByPoiId(id) + commentMapper.countByPoiId(id) + checkinMapper.countByPoiId(id);
        if (refs > 0) {
            throw new IllegalArgumentException("该 POI 存在用户收藏/评论/打卡记录，禁止物理删除，请先下架（status=0）");
        }
        poiSpotMapper.deleteById(id);
        adminAuditService.log(adminUserId, "POI_DELETE", "poi", id, "{}", null);
    }

    @Override
    public PageResult<ScenicActionUserVO> pageFavoriteUsers(long poiId, int page, int size) {
        requirePoi(poiId);
        int p = Math.max(page, 1);
        int s = Math.min(Math.max(size, 1), 100);
        int offset = (p - 1) * s;
        long total = favoriteMapper.countByPoiId(poiId);
        List<ScenicUserActionJoinRow> rows = total == 0 ? List.of()
                : favoriteMapper.selectFavoriteUsersPageByPoiId(poiId, offset, s);
        return toUserPage(total, rows);
    }

    @Override
    public PageResult<ScenicActionUserVO> pageCheckinUsers(long poiId, int page, int size) {
        requirePoi(poiId);
        int p = Math.max(page, 1);
        int s = Math.min(Math.max(size, 1), 100);
        int offset = (p - 1) * s;
        long total = checkinMapper.countByPoiId(poiId);
        List<ScenicUserActionJoinRow> rows = total == 0 ? List.of()
                : checkinMapper.selectCheckinUsersPageByPoiId(poiId, offset, s);
        return toUserPage(total, rows);
    }

    private void requirePoi(long poiId) {
        if (poiSpotMapper.findByIdForAdmin(poiId) == null) {
            throw new IllegalArgumentException("POI 不存在");
        }
    }

    private static PageResult<ScenicActionUserVO> toUserPage(long total, List<ScenicUserActionJoinRow> rows) {
        List<ScenicActionUserVO> records = rows.stream().map(AdminPoiServiceImpl::toActionUserVo).collect(Collectors.toList());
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

    private List<String> resolveTagCodesForWrite(PoiSpot body, boolean creating) {
        List<String> raw = body.getTagCodes();
        if (raw == null || raw.isEmpty()) {
            if (body.getCategoryCode() != null && !body.getCategoryCode().isBlank()) {
                raw = List.of(body.getCategoryCode());
            }
        }
        if (raw == null || raw.isEmpty()) {
            throw new IllegalArgumentException(creating ? "请至少选择一个标签（tagCodes）" : "缺少标签");
        }
        return normalizeTagCodes(raw);
    }

    private static List<String> normalizeTagCodes(List<String> raw) {
        LinkedHashSet<String> set = new LinkedHashSet<>();
        for (String t : raw) {
            if (t == null || t.isBlank()) {
                continue;
            }
            String c = t.trim().toUpperCase();
            if (!c.matches("[A-Z][A-Z0-9_]{1,31}")) {
                throw new IllegalArgumentException("非法标签代码：" + t);
            }
            set.add(c);
        }
        if (set.isEmpty()) {
            throw new IllegalArgumentException("至少保留一个有效标签");
        }
        return new ArrayList<>(set);
    }

    private Long pickPrimaryCategoryId(List<String> tagCodes) {
        List<PoiCategory> cats = new ArrayList<>();
        for (String code : tagCodes) {
            PoiCategory pc = poiCategoryMapper.findByCode(code);
            if (pc == null) {
                throw new IllegalArgumentException("未知标签：" + code);
            }
            if (pc.getStatus() != null && pc.getStatus() == 0) {
                throw new IllegalArgumentException("标签已停用：" + code);
            }
            cats.add(pc);
        }
        return cats.stream()
                .max(Comparator.comparingInt(c -> c.getSortOrder() == null ? 0 : c.getSortOrder()))
                .map(PoiCategory::getId)
                .orElseThrow(() -> new IllegalArgumentException("无法解析主展示分类"));
    }

    private void replaceTags(long poiId, List<String> tagCodes) {
        poiSpotTagMapper.deleteByPoiId(poiId);
        for (String code : tagCodes) {
            poiSpotTagMapper.insert(poiId, code);
        }
    }

    private static void validateRequired(PoiSpot spot, Long categoryId) {
        if (categoryId == null) {
            throw new IllegalArgumentException("品类无效");
        }
        if (spot.getName() == null || spot.getName().isBlank()) {
            throw new IllegalArgumentException("名称不能为空");
        }
        if (spot.getLocation() == null || spot.getLocation().isBlank()) {
            throw new IllegalArgumentException("详细地址不能为空");
        }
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
}
