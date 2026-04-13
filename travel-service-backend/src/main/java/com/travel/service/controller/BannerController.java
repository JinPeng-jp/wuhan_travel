package com.travel.service.controller;

import com.travel.service.entity.Banner;
import com.travel.service.mapper.BannerMapper;
import com.travel.service.vo.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class BannerController {

    @Autowired
    private BannerMapper bannerMapper;

    @GetMapping("/banner/list")
    public Result<List<Banner>> list() {
        List<Banner> banners = bannerMapper.findAll();
        return Result.success(banners);
    }
}
