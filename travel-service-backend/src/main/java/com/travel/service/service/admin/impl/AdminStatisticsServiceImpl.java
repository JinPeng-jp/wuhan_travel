package com.travel.service.service.admin.impl;

import com.travel.service.mapper.ScenicSpotMapper;
import com.travel.service.service.admin.AdminStatisticsService;
import com.travel.service.vo.ScenicStatRowVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AdminStatisticsServiceImpl implements AdminStatisticsService {

    @Autowired
    private ScenicSpotMapper scenicSpotMapper;

    @Override
    public List<ScenicStatRowVO> scenicHeatOverview() {
        return scenicSpotMapper.selectAdminStatRows();
    }
}
