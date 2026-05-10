package com.travel.service.config;

import com.alibaba.dashscope.aigc.generation.Generation;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;

@Configuration
public class DashScopeConfig {

    @Bean
    public Generation generationClient() {
        return new Generation();
    }

    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
}