package com.travel.service.controller;

import com.travel.service.entity.AIConversation;
import com.travel.service.entity.AIMessage;
import com.travel.service.service.AIAssistantService;
import com.travel.service.vo.Result;
import com.travel.service.vo.ai.AskResponseVO;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final AIAssistantService aiAssistantService;

    @PostMapping("/ask")
    public Result<AskResponseVO> ask(@RequestHeader(value = "X-User-Id", required = false) Long userId,
                                     @RequestBody AskRequest request) {
        try {
            AskResponseVO resp = aiAssistantService.ask(userId, request.getConversationId(), request.getQuestion());
            return Result.success(resp);
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @GetMapping("/conversations")
    public Result<List<AIConversation>> listConversations(@RequestHeader(value = "X-User-Id", required = false) Long userId,
                                                          @RequestParam(defaultValue = "1") int page,
                                                          @RequestParam(defaultValue = "20") int size) {
        if (userId == null) {
            return Result.error(401, "请先登录后再查看会话");
        }
        return Result.success(aiAssistantService.listConversations(userId, page, size));
    }

    @GetMapping("/conversations/{id}/messages")
    public Result<List<AIMessage>> listMessages(@RequestHeader(value = "X-User-Id", required = false) Long userId,
                                                @PathVariable Long id,
                                                @RequestParam(defaultValue = "1") int page,
                                                @RequestParam(defaultValue = "50") int size) {
        try {
            return Result.success(aiAssistantService.listMessages(userId, id, page, size));
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PostMapping("/conversations/{id}/archive")
    public Result<Void> archiveConversation(@RequestHeader(value = "X-User-Id", required = false) Long userId,
                                            @PathVariable Long id) {
        try {
            aiAssistantService.archiveConversation(userId, id);
            return Result.success(null);
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PostMapping("/feedback")
    public Result<Void> feedback(@RequestBody FeedbackRequest req) {
        try {
            aiAssistantService.submitFeedback(req.getMessageId(), req.getFeedback(), req.getText());
            return Result.success(null);
        } catch (IllegalArgumentException e) {
            return Result.error(400, e.getMessage());
        }
    }

    @GetMapping("/quick-questions")
    public Result<List<String>> quickQuestions() {
        return Result.success(List.of(
                "武汉第一次来，怎么玩一天最顺路？",
                "东湖和黄鹤楼怎么安排不绕路？",
                "本周有哪些适合拍照打卡的活动？",
                "推荐几条适合亲子的武汉路线",
                "武汉有哪些值得专门去吃的美食？",
                "下雨天在武汉适合去哪里？",
                "帮我规划一条晚上也能玩的路线",
                "有哪些不太累的 Citywalk 选择？"
        ));
    }

    @Data
    public static class AskRequest {
        private Long conversationId;
        private String question;
    }

    @Data
    public static class FeedbackRequest {
        private Long messageId;
        private int feedback;
        private String text;
    }
}
