package com.travel.service.service;

import com.travel.service.entity.AIConversation;
import com.travel.service.entity.AIMessage;
import com.travel.service.vo.ai.AskResponseVO;

import java.util.List;

public interface AIAssistantService {

    AIConversation createConversation(Long userId, String title);

    List<AIConversation> listConversations(Long userId, int page, int size);

    List<AIMessage> listMessages(Long userId, Long conversationId, int page, int size);

    AskResponseVO ask(Long userId, Long conversationId, String question);

    void archiveConversation(Long userId, Long conversationId);

    void submitFeedback(Long messageId, int feedback, String text);
}
