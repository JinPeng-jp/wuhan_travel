package com.travel.service.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "dashscope")
public class DashScopeProperties {

    /** 是否启用真实 LLM（false 时回退到 Mock） */
    private boolean enabled = false;

    /** 阿里云 DashScope API Key */
    private String apiKey = "";

    /** 模型名称，默认 qwen-turbo */
    private String model = "qwen-turbo";

    /** 最大 token 数 */
    private Integer maxTokens = 800;

    /** 温度参数 */
    private Double temperature = 0.7;
}