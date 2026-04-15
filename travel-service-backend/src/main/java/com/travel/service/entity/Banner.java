package com.travel.service.entity;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class Banner {
    private Long id;
    private String imageUrl;
    private Integer linkType;

    @JsonAlias({"link_id"})
    private Long linkId;

    private LocalDateTime createTime;

    /** 小程序与部分客户端习惯 snake_case，与 linkId 同值一并输出 */
    @JsonProperty(value = "link_id", access = JsonProperty.Access.READ_ONLY)
    public Long getLink_id() {
        return linkId;
    }

    @JsonProperty(value = "image_url", access = JsonProperty.Access.READ_ONLY)
    public String getImage_url() {
        return imageUrl;
    }
}
