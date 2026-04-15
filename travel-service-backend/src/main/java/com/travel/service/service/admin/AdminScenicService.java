package com.travel.service.service.admin;

import com.travel.service.entity.ScenicSpot;
import com.travel.service.vo.admin.PageResult;
import com.travel.service.vo.admin.ScenicActionUserVO;
import org.springframework.web.multipart.MultipartFile;

public interface AdminScenicService {

    PageResult<ScenicSpot> page(int page, int size, String keyword, Integer isHot, Integer status);

    PageResult<ScenicActionUserVO> pageFavoriteUsers(long scenicId, int page, int size);

    PageResult<ScenicActionUserVO> pageCheckinUsers(long scenicId, int page, int size);

    ScenicSpot getById(long id);

    ScenicSpot create(ScenicSpot spot, long adminUserId);

    ScenicSpot update(long id, ScenicSpot spot, long adminUserId);

    void updateStatus(long id, int status, long adminUserId);

    void updateHot(long id, int isHot, long adminUserId);

    void delete(long id, long adminUserId);

    /**
     * 上传景点第 slot 张图到 OSS：figure/scenic_{id}_{slot}.{jpg|png|webp}，并合并写入 cover_images（逗号分隔 1、2 两张）。
     *
     * @param slot 1 列表封面，2 第二张展示图
     */
    ScenicSpot uploadScenicImage(long id, int slot, MultipartFile file, long adminUserId);
}
