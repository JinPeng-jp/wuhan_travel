package com.travel.service.service.admin;

import com.travel.service.entity.Strategy;
import com.travel.service.vo.admin.PageResult;
import org.springframework.web.multipart.MultipartFile;

public interface AdminStrategyService {

    PageResult<Strategy> page(int page, int size, String keyword, String tag, Integer status);

    Strategy getById(long id);

    Strategy create(Strategy body, long adminUserId);

    Strategy update(long id, Strategy body, long adminUserId);

    void updateStatus(long id, int status, long adminUserId);

    void delete(long id, long adminUserId);

    Strategy uploadCover(long id, MultipartFile file, long adminUserId);
}
