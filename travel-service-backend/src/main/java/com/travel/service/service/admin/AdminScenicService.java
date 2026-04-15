package com.travel.service.service.admin;

import com.travel.service.entity.ScenicSpot;
import com.travel.service.vo.admin.PageResult;
import com.travel.service.vo.admin.ScenicActionUserVO;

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
}
