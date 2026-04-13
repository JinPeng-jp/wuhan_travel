package com.travel.service.service.impl;

import com.travel.service.entity.Favorite;
import com.travel.service.entity.ScenicSpot;
import com.travel.service.mapper.FavoriteMapper;
import com.travel.service.mapper.ScenicSpotMapper;
import com.travel.service.service.ScenicService;
import com.travel.service.vo.ScenicVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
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

    @Override
    public List<ScenicVO> getHotList(Long userId) {
        List<ScenicSpot> spots = scenicSpotMapper.findHotList();
        List<ScenicVO> vos = new ArrayList<>();
        
        List<Long> scenicIds = spots.stream().map(ScenicSpot::getId).collect(Collectors.toList());
        List<Long> favoritedIds = userId != null ? favoriteMapper.findScenicIdsByUser(userId) : new ArrayList<>();
        
        for (ScenicSpot spot : spots) {
            ScenicVO vo = convertToVO(spot);
            vo.setFavoriteCount(favoriteMapper.countByScenicId(spot.getId()));
            vo.setIsFavorited(favoritedIds.contains(spot.getId()));
            if (spot.getCoverImages() != null && !spot.getCoverImages().isEmpty()) {
                vo.setCoverImage(spot.getCoverImages().split(",")[0].trim()); // first image
            }
            vos.add(vo);
        }
        return vos;
    }

    @Override
    public ScenicVO getDetail(Long id, Long userId) {
        ScenicSpot spot = scenicSpotMapper.findById(id);
        if (spot == null) return null;
        
        ScenicVO vo = convertToVO(spot);
        vo.setFavoriteCount(favoriteMapper.countByScenicId(id));
        vo.setIsFavorited(userId != null && favoriteMapper.findByUserAndScenic(userId, id) != null);
        vo.setCheckedInToday(userId != null && checkinMapper.existsToday(userId, id));
        
        // Parse images
        if (spot.getCoverImages() != null) {
            String[] imgs = spot.getCoverImages().split(",");
            List<String> imageList = new ArrayList<>();
            for (String img : imgs) {
                if (!img.trim().isEmpty()) imageList.add(img.trim());
            }
            vo.setImages(imageList);
        }
        return vo;
    }

    @Override
    @Transactional
    public boolean toggleFavorite(Long userId, Long scenicId) {
        Favorite existing = favoriteMapper.findByUserAndScenic(userId, scenicId);
        if (existing != null) {
            favoriteMapper.deleteByUserAndScenic(userId, scenicId);
            return false; // now unfavorited
        } else {
            Favorite fav = new Favorite();
            fav.setUserId(userId);
            fav.setScenicId(scenicId);
            favoriteMapper.insert(fav);
            return true; // now favorited
        }
    }

    @Override
    @Transactional
    public boolean checkin(Long userId, Long scenicId) {
        // Simple checkin (allow multiple for MVP demo)
        com.travel.service.entity.Checkin checkin = new com.travel.service.entity.Checkin();
        checkin.setUserId(userId);
        checkin.setScenicId(scenicId);
        checkinMapper.insert(checkin);
        return true;
    }

    private ScenicVO convertToVO(ScenicSpot spot) {
        ScenicVO vo = new ScenicVO();
        vo.setId(spot.getId());
        vo.setName(spot.getName());
        vo.setLocation(spot.getLocation());           // 详细地址
        vo.setShortAddress(spot.getShortAddress());   // 简短地址
        vo.setShortIntro(spot.getShortIntro());       // 简短介绍
        vo.setPlayTime(spot.getPlayTime());
        vo.setDescription(spot.getDescription());       // 详细介绍
        vo.setImages(new ArrayList<>()); // default
        return vo;
    }
}
