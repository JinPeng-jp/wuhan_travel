package com.travel.service.controller.admin;

import com.travel.service.admin.AdminConstants;
import com.travel.service.entity.PoiCategory;
import com.travel.service.mapper.PoiCategoryMapper;
import com.travel.service.service.admin.AdminAuditService;
import com.travel.service.vo.Result;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/poi-category")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class AdminPoiCategoryController {

    @Autowired
    private PoiCategoryMapper poiCategoryMapper;

    @Autowired
    private AdminAuditService adminAuditService;

    @GetMapping("/list")
    public Result<List<PoiCategory>> list() {
        return Result.success(poiCategoryMapper.selectAll());
    }

    @GetMapping("/{code}")
    public Result<PoiCategory> detail(@PathVariable String code) {
        PoiCategory c = poiCategoryMapper.findByCode(code);
        if (c == null) {
            return Result.error(404, "品类不存在");
        }
        return Result.success(c);
    }

    @PutMapping("/{code}")
    public Result<String> update(@PathVariable String code,
                                 @RequestBody PoiCategory body,
                                 @RequestAttribute(AdminConstants.ADMIN_USER_ID) Long adminUserId,
                                 HttpServletRequest request) {
        PoiCategory existing = poiCategoryMapper.findByCode(code);
        if (existing == null) {
            return Result.error(404, "品类不存在");
        }
        body.setCode(code);
        if (body.getName() == null || body.getName().isBlank()) {
            body.setName(existing.getName());
        }
        if (body.getSortOrder() == null) {
            body.setSortOrder(existing.getSortOrder());
        }
        if (body.getStatus() == null) {
            body.setStatus(existing.getStatus());
        }
        poiCategoryMapper.updateByCode(body);
        adminAuditService.log(adminUserId, "POI_CATEGORY_UPDATE", "poi_category", existing.getId(), "{}", request.getRemoteAddr());
        return Result.success("ok");
    }
}
