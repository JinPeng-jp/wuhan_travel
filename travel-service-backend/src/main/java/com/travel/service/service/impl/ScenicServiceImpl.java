package com.travel.service.service.impl;

import com.travel.service.entity.Checkin;
import com.travel.service.entity.Favorite;
import com.travel.service.entity.ScenicSpot;
import com.travel.service.mapper.FavoriteMapper;
import com.travel.service.mapper.PoiMapper;
import com.travel.service.mapper.ScenicSpotMapper;
import com.travel.service.service.ScenicService;
import com.travel.service.vo.ScenicVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ScenicServiceImpl implements ScenicService {

    @Autowired
    private ScenicSpotMapper scenicSpotMapper;

    @Autowired
    private FavoriteMapper favoriteMapper;

    @Autowired
    private com.travel.service.mapper.CheckinMapper checkinMapper;

    @Autowired
    private PoiMapper poiMapper;

    @Override
    public List<ScenicVO> getHotList(Long userId) {
        List<ScenicSpot> spots = scenicSpotMapper.findHotList();
        List<ScenicVO> vos = new ArrayList<>();

        for (ScenicSpot spot : spots) {
            ScenicVO vo = convertToVO(spot);
            Long poiId = poiMapper.findIdByLegacyScenicId(spot.getId());
            int fc = poiId != null ? favoriteMapper.countByPoiId(poiId) : favoriteMapper.countByScenicId(spot.getId());
            vo.setFavoriteCount(fc);
            vo.setIsFavorited(userId != null && isFavoritedForScenic(userId, spot.getId(), poiId));
            if (spot.getCoverImages() != null && !spot.getCoverImages().isEmpty()) {
                vo.setCoverImage(spot.getCoverImages().split(",")[0].trim());
            }
            vos.add(vo);
        }
        return vos;
    }

    private boolean isFavoritedForScenic(Long userId, Long scenicId, Long poiId) {
        if (favoriteMapper.findByUserAndScenic(userId, scenicId) != null) {
            return true;
        }
        return poiId != null && favoriteMapper.findByUserAndPoi(userId, poiId) != null;
    }

    @Override
    public ScenicVO getDetail(Long id, Long userId) {
        ScenicSpot spot = scenicSpotMapper.findById(id);
        if (spot == null) {
            return null;
        }

        ScenicVO vo = convertToVO(spot);
        Long poiId = poiMapper.findIdByLegacyScenicId(id);
        int fc = poiId != null ? favoriteMapper.countByPoiId(poiId) : favoriteMapper.countByScenicId(id);
        vo.setFavoriteCount(fc);
        vo.setIsFavorited(userId != null && isFavoritedForScenic(userId, id, poiId));
        boolean checked = userId != null && checkinMapper.existsToday(userId, id);
        if (!checked && userId != null && poiId != null) {
            checked = checkinMapper.existsTodayByPoiId(userId, poiId);
        }
        vo.setCheckedInToday(checked);

        if (spot.getCoverImages() != null) {
            String[] imgs = spot.getCoverImages().split(",");
            List<String> imageList = new ArrayList<>();
            for (String img : imgs) {
                if (!img.trim().isEmpty()) {
                    imageList.add(img.trim());
                }
            }
            vo.setImages(imageList);
        }
        return vo;
    }

    @Override
    @Transactional
    public boolean toggleFavorite(Long userId, Long scenicId) {
        Long poiId = poiMapper.findIdByLegacyScenicId(scenicId);
        if (poiId == null) {
            throw new IllegalStateException("景点未同步到 POI 表，请执行 data.sql 中 POI 迁移或联系管理员");
        }
        if (favoriteMapper.findByUserAndPoi(userId, poiId) != null) {
            favoriteMapper.deleteByUserAndPoi(userId, poiId);
            return false;
        }
        Favorite fav = new Favorite();
        fav.setUserId(userId);
        fav.setScenicId(scenicId);
        fav.setPoiId(poiId);
        favoriteMapper.insert(fav);
        return true;
    }

    @Override
    @Transactional
    public boolean checkin(Long userId, Long scenicId) {
        Long poiId = poiMapper.findIdByLegacyScenicId(scenicId);
        Checkin checkin = new Checkin();
        checkin.setUserId(userId);
        checkin.setScenicId(scenicId);
        checkin.setPoiId(poiId);
        checkinMapper.insert(checkin);
        return true;
    }

    private ScenicVO convertToVO(ScenicSpot spot) {
        ScenicVO vo = new ScenicVO();
        vo.setId(spot.getId());
        vo.setName(spot.getName());
        vo.setLocation(spot.getLocation());
        vo.setShortAddress(spot.getShortAddress());
        vo.setShortIntro(spot.getShortIntro());
        vo.setPlayTime(spot.getPlayTime());
        vo.setDescription(spot.getDescription());
        vo.setLatitude(spot.getLatitude());
        vo.setLongitude(spot.getLongitude());
        vo.setPriceAmount(spot.getPriceAmount());
        vo.setPriceLabel(spot.getPriceLabel());
        vo.setImages(new ArrayList<>());
        return vo;
    }
}
