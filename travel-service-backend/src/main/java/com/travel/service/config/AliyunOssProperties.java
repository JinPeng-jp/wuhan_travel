package com.travel.service.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Data
@ConfigurationProperties(prefix = "aliyun.oss")
public class AliyunOssProperties {

    /**
     * 为 false 时仅生成公网 URL，实际上传接口会提示未启用（便于本地开发）。
     */
    private boolean enabled = false;

    /**
     * OSS 访问域名，可写 oss-cn-beijing.aliyuncs.com 或完整 https URL。
     */
    private String endpoint = "oss-cn-beijing.aliyuncs.com";

    private String bucket = "jp-java-01";

    /**
     * 浏览器与小程序访问用的公网基址，不含末尾斜杠。
     */
    private String publicBaseUrl = "https://jp-java-01.oss-cn-beijing.aliyuncs.com";

    private String accessKeyId = "";

    private String accessKeySecret = "";
}
