package com.travel.service.bootstrap;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * 存量库可能缺少 {@code poi_spot_tag}，会导致管理端地点列表与小程序 {@code /api/poi/list} 500。
 * 启动时幂等建表并从 {@code poi_spot.category_id} 回填标签行。
 */
@Component
@Order(5)
public class PoiSpotTagSchemaRunner implements ApplicationRunner {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Override
    public void run(ApplicationArguments args) {
        try {
            jdbcTemplate.execute("""
                    CREATE TABLE IF NOT EXISTS `poi_spot_tag` (
                      `poi_id` bigint(20) NOT NULL,
                      `tag_code` varchar(32) NOT NULL,
                      PRIMARY KEY (`poi_id`, `tag_code`),
                      KEY `idx_pst_tag` (`tag_code`),
                      CONSTRAINT `fk_pst_poi` FOREIGN KEY (`poi_id`) REFERENCES `poi_spot` (`id`) ON DELETE CASCADE
                    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
                    """);
        } catch (Exception e) {
            System.err.println("[PoiSpotTagSchema] 建表 poi_spot_tag 失败，请检查库权限或手动执行 db/poi-spot-tag.sql: " + e.getMessage());
            return;
        }
        try {
            int n = jdbcTemplate.update("""
                    INSERT IGNORE INTO `poi_spot_tag` (`poi_id`, `tag_code`)
                    SELECT p.`id`, UPPER(TRIM(c.`code`))
                    FROM `poi_spot` p
                             INNER JOIN `poi_category` c ON c.`id` = p.`category_id`
                    """);
            System.out.println("[PoiSpotTagSchema] poi_spot_tag 已就绪（INSERT IGNORE 影响行数: " + n + "）");
        } catch (Exception e) {
            System.err.println("[PoiSpotTagSchema] 从 category_id 回填标签失败: " + e.getMessage());
        }
    }
}
