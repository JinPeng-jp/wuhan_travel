package com.travel.service.service.admin;

import com.travel.service.entity.PoiSpot;
import com.travel.service.vo.admin.PageResult;
import com.travel.service.vo.admin.ScenicActionUserVO;
import org.springframework.web.multipart.MultipartFile;

public interface AdminPoiService {

    /** @param tagCode 可选；筛选拥有该标签的地点。为空则列出全部地点。 */
    PageResult<PoiSpot> page(int page, int size, String tagCode, String keyword, Integer status, Integer isHot);

    PoiSpot getById(long id);

    PoiSpot create(PoiSpot body, long adminUserId);

    PoiSpot update(long id, PoiSpot body, long adminUserId);

    void updateStatus(long id, int status, long adminUserId);

    void updateHot(long id, int isHot, long adminUserId);

    void delete(long id, long adminUserId);

    PoiSpot uploadImage(long id, int slot, MultipartFile file, long adminUserId);

    PageResult<ScenicActionUserVO> pageFavoriteUsers(long poiId, int page, int size);

    PageResult<ScenicActionUserVO> pageCheckinUsers(long poiId, int page, int size);
}
