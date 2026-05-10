package com.travel.service.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "openai")
public class OpenAIProperties {

    /** 是否启用 OpenAI 兼容接口（DashScope 兼容模式） */
    private boolean enabled = false;

    /** API Key（对应 OPENAI_API_KEY 环境变量） */
    private String apiKey = "";

    /** Base URL（对应 OPENAI_BASE_URL 环境变量） */
    private String baseUrl = "https://dashscope.aliyuncs.com/compatible-mode/v1";

    /** 模型名称，例如 qwen-turbo、qwen-plus、qwen-max */
    private String model = "qwen-turbo";

    /** 最大 token 数 */
    private Integer maxTokens = 800;

    /** 温度参数 0~2 */
    private Double temperature = 0.7;
}