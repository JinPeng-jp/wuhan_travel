package com.travel.service.vo.ai;

import lombok.Data;

import java.util.List;

@Data
public class AskResponseVO {
    private Long conversationId;
    private Long messageId;
    private String answer;
    private String model;
    private List<SourceItem> sources;
    private List<String> followUpQuestions;

    @Data
    public static class SourceItem {
        private String type;
        private Long id;
        private String title;
        private String subtitle;
        private String snippet;
        private String path;
    }
}
