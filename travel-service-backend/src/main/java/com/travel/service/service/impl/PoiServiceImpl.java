package com.travel.service.service.impl;

import com.travel.service.entity.Checkin;
import com.travel.service.entity.Favorite;
import com.travel.service.mapper.CheckinMapper;
import com.travel.service.mapper.FavoriteMapper;
import com.travel.service.mapper.HomeHotPoiMapper;
import com.travel.service.mapper.PoiMapper;
import com.travel.service.service.PoiService;
import com.travel.service.vo.HomeHotRecommendItemVO;
import com.travel.service.vo.PoiCardVO;
import com.travel.service.vo.PoiDetailVO;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PoiServiceImpl implements PoiService {

    @Autowired
    private PoiMapper poiMapper;

    @Autowired
    private HomeHotPoiMapper homeHotPoiMapper;

    @Autowired
    private FavoriteMapper favoriteMapper;

    @Autowired
    private CheckinMapper checkinMapper;

    @Override
    public List<PoiCardVO> listByCategoryCode(String code) {
        if (!StringUtils.hasText(code)) {
            return new ArrayList<>();
        }
        List<PoiCardVO> rows = poiMapper.findCardListByCategoryCode(code.trim().toUpperCase());
        for (PoiCardVO vo : rows) {
            fillCoverImage(vo);
        }
        return rows;
    }

    @Override
    public List<HomeHotRecommendItemVO> listHomeHotRecommend() {
        return homeHotPoiMapper.selectMiniListed();
    }

    @Override
    public PoiCardVO getCardById(Long id) {
        if (id == null || id <= 0) {
            return null;
        }
        PoiCardVO vo = poiMapper.findCardById(id);
        if (vo != null) {
            fillCoverImage(vo);
        }
        return vo;
    }

    @Override
    public PoiDetailVO getDetail(Long id, Long userId) {
        PoiCardVO base = getCardById(id);
        if (base == null) {
            return null;
        }
        PoiDetailVO vo = new PoiDetailVO();
        BeanUtils.copyProperties(base, vo);
        vo.setImages(parseImages(base.getCoverImages()));
        vo.setIntroSectionTitle(introTitle(base.getCategoryCode()));
        vo.setVisitTimePrefix(visitPrefix(base.getCategoryCode()));
        vo.setPlayTime(resolvePlayTime(base));
        int fc = favoriteMapper.countByPoiId(id);
        vo.setFavoriteCount(fc);
        vo.setIsFavorited(userId != null && favoriteMapper.findByUserAndPoi(userId, id) != null);
        vo.setCheckedInToday(userId != null && checkinMapper.existsTodayByPoiId(userId, id));
        return vo;
    }

    private static String resolvePlayTime(PoiCardVO base) {
        if (StringUtils.hasText(base.getPlayTime())) {
            return base.getPlayTime();
        }
        if (StringUtils.hasText(base.getShopRecommendedVisit())) {
            return base.getShopRecommendedVisit();
        }
        if (StringUtils.hasText(base.getMuseumRecommendedVisit())) {
            return base.getMuseumRecommendedVisit();
        }
        if (StringUtils.hasText(base.getParkRecommendedVisit())) {
            return base.getParkRecommendedVisit();
        }
        if (StringUtils.hasText(base.getShowRecommendedVisit())) {
            return base.getShowRecommendedVisit();
        }
        if (StringUtils.hasText(base.getLibraryOpenHoursSummary())) {
            return base.getLibraryOpenHoursSummary();
        }
        return null;
    }

    private static String visitPrefix(String code) {
        if (code == null) {
            return "建议停留";
        }
        return switch (code) {
            case "SCENIC", "MUSEUM", "PARK" -> "建议游玩";
            case "HOTEL", "FOOD", "LIBRARY", "SHOP", "SHOW" -> "建议停留";
            default -> "建议停留";
        };
    }

    private static String introTitle(String code) {
        if (code == null) {
            return "介绍";
        }
        return switch (code) {
            case "SCENIC" -> "景点介绍";
            case "HOTEL" -> "酒店介绍";
            case "FOOD" -> "美食介绍";
            case "LIBRARY" -> "馆舍介绍";
            case "SHOP" -> "购物介绍";
            case "MUSEUM" -> "展馆介绍";
            case "PARK" -> "园区介绍";
            case "SHOW" -> "场馆介绍";
            default -> "介绍";
        };
    }

    @Override
    @Transactional
    public boolean toggleFavorite(Long userId, Long poiId) {
        if (favoriteMapper.findByUserAndPoi(userId, poiId) != null) {
            favoriteMapper.deleteByUserAndPoi(userId, poiId);
            return false;
        }
        Favorite fav = new Favorite();
        fav.setUserId(userId);
        fav.setPoiId(poiId);
        fav.setScenicId(null);
        favoriteMapper.insert(fav);
        return true;
    }

    @Override
    @Transactional
    public boolean checkin(Long userId, Long poiId) {
        Checkin c = new Checkin();
        c.setUserId(userId);
        c.setPoiId(poiId);
        c.setScenicId(null);
        checkinMapper.insert(c);
        return true;
    }

    private static void fillCoverImage(PoiCardVO vo) {
        String raw = vo.getCoverImages();
        if (!StringUtils.hasText(raw)) {
            return;
        }
        String first = raw.split(",")[0].trim();
        if (StringUtils.hasText(first)) {
            vo.setCoverImage(first);
        }
    }

    private static List<String> parseImages(String coverImages) {
        if (!StringUtils.hasText(coverImages)) {
            return new ArrayList<>();
        }
        return Arrays.stream(coverImages.split(","))
                .map(String::trim)
                .filter(StringUtils::hasText)
                .collect(Collectors.toList());
    }
}
