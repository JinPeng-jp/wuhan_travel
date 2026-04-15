package com.travel.service.service.admin;

import com.travel.service.entity.Banner;

import java.util.List;

public interface AdminBannerService {

    List<Banner> listAll();

    Banner getById(long id);

    Banner create(Banner banner, long adminUserId, String clientIp);

    Banner update(long id, Banner banner, long adminUserId, String clientIp);

    void delete(long id, long adminUserId, String clientIp);
}
