package com.travel.service.service.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.travel.service.config.DashScopeProperties;
import com.travel.service.config.OpenAIProperties;
import com.travel.service.entity.AIConversation;
import com.travel.service.entity.AIKnowledgeDoc;
import com.travel.service.entity.AIMessage;
import com.travel.service.entity.Activity;
import com.travel.service.entity.PoiSpot;
import com.travel.service.entity.Strategy;
import com.travel.service.mapper.AIConversationMapper;
import com.travel.service.mapper.AIKnowledgeDocMapper;
import com.travel.service.mapper.AIMessageMapper;
import com.travel.service.mapper.ActivityMapper;
import com.travel.service.mapper.PoiSpotMapper;
import com.travel.service.mapper.StrategyMapper;
import com.travel.service.service.AIAssistantService;
import com.travel.service.vo.ai.AskResponseVO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Supplier;

@Service
@RequiredArgsConstructor
@Slf4j
public class AIAssistantServiceImpl implements AIAssistantService {

    private static final int MAX_CONTEXT_ITEMS = 8;
    private static final int MAX_HISTORY_ITEMS = 10;
    private static final String MODEL_FALLBACK = "local-travel-assistant";
    private static final ZoneId APP_ZONE = ZoneId.of("Asia/Shanghai");
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy年M月d日");

    private final AIConversationMapper conversationMapper;
    private final AIMessageMapper messageMapper;
    private final AIKnowledgeDocMapper knowledgeDocMapper;
    private final PoiSpotMapper poiSpotMapper;
    private final ActivityMapper activityMapper;
    private final StrategyMapper strategyMapper;
    private final DashScopeProperties dashScopeProperties;
    private final OpenAIProperties openAIProperties;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Override
    @Transactional
    public AIConversation createConversation(Long userId, String title) {
        AIConversation conv = new AIConversation();
        conv.setUserId(userId);
        conv.setTitle(normalizeTitle(title));
        conv.setStatus(1);
        conv.setMeta("{}");
        conv.setCreatedAt(LocalDateTime.now());
        conv.setUpdatedAt(LocalDateTime.now());
        conversationMapper.insert(conv);
        return conv;
    }

    @Override
    public List<AIConversation> listConversations(Long userId, int page, int size) {
        int safePage = Math.max(page, 1);
        int safeSize = Math.min(Math.max(size, 1), 50);
        int offset = (safePage - 1) * safeSize;
        return conversationMapper.selectByUserId(userId, offset, safeSize);
    }

    @Override
    public List<AIMessage> listMessages(Long userId, Long conversationId, int page, int size) {
        AIConversation conv = resolveConversation(userId, conversationId, "history");
        int safePage = Math.max(page, 1);
        int safeSize = Math.min(Math.max(size, 1), 100);
        int offset = (safePage - 1) * safeSize;
        return messageMapper.selectByConversationId(conv.getId(), offset, safeSize);
    }

    @Override
    @Transactional
    public void archiveConversation(Long userId, Long conversationId) {
        AIConversation conv = resolveConversation(userId, conversationId, "archive");
        conv.setStatus(0);
        conv.setUpdatedAt(LocalDateTime.now());
        conversationMapper.update(conv);
    }

    @Override
    @Transactional
    public AskResponseVO ask(Long userId, Long conversationId, String question) {
        String cleanedQuestion = question == null ? "" : question.trim();
        if (userId == null) {
            throw new IllegalArgumentException("请先登录后再使用 AI 助手");
        }
        if (cleanedQuestion.isBlank()) {
            throw new IllegalArgumentException("问题不能为空");
        }
        if (cleanedQuestion.length() > 500) {
            throw new IllegalArgumentException("问题太长了，请控制在 500 字以内");
        }

        AIConversation conv = resolveConversation(userId, conversationId, cleanedQuestion);
        Long resolvedConversationId = conv.getId();

        List<AIMessage> history = messageMapper.selectByConversationId(resolvedConversationId, 0, 30);
        List<AskResponseVO.SourceItem> sources = retrieveSources(cleanedQuestion);

        AIMessage userMsg = new AIMessage();
        userMsg.setConversationId(resolvedConversationId);
        userMsg.setRole("user");
        userMsg.setContent(cleanedQuestion);
        userMsg.setCreatedAt(LocalDateTime.now());
        messageMapper.insert(userMsg);

        String model = resolveModelName();
        String answer = generateAnswer(cleanedQuestion, history, sources);

        AIMessage aiMsg = new AIMessage();
        aiMsg.setConversationId(resolvedConversationId);
        aiMsg.setRole("assistant");
        aiMsg.setContent(answer);
        aiMsg.setModel(model);
        aiMsg.setTokens(Math.max(1, answer.length() / 2));
        aiMsg.setSources(toJson(sources));
        aiMsg.setFeedback(0);
        aiMsg.setCreatedAt(LocalDateTime.now());
        messageMapper.insert(aiMsg);

        conv.setUpdatedAt(LocalDateTime.now());
        if (conv.getTitle() == null || "新对话".equals(conv.getTitle())) {
            conv.setTitle(normalizeTitle(cleanedQuestion));
        }
        conversationMapper.update(conv);

        AskResponseVO vo = new AskResponseVO();
        vo.setConversationId(resolvedConversationId);
        vo.setMessageId(aiMsg.getId());
        vo.setAnswer(answer);
        vo.setModel(model);
        vo.setSources(sources);
        vo.setFollowUpQuestions(buildFollowUps(cleanedQuestion, sources));
        return vo;
    }

    @Override
    public void submitFeedback(Long messageId, int feedback, String text) {
        if (messageId == null) {
            throw new IllegalArgumentException("消息不存在");
        }
        AIMessage msg = new AIMessage();
        msg.setId(messageId);
        msg.setFeedback(feedback > 0 ? 1 : feedback < 0 ? -1 : 0);
        msg.setFeedbackText(text == null ? null : text.trim());
        messageMapper.updateFeedback(msg);
    }

    private AIConversation resolveConversation(Long userId, Long conversationId, String question) {
        if (conversationId == null) {
            return createConversation(userId, question);
        }
        AIConversation conv = conversationMapper.findById(conversationId);
        if (conv == null || !Objects.equals(conv.getUserId(), userId)) {
            throw new IllegalArgumentException("会话不存在或无权访问");
        }
        if (conv.getStatus() != null && conv.getStatus() == 0) {
            throw new IllegalArgumentException("该会话已归档，请新建对话");
        }
        return conv;
    }

    private List<AskResponseVO.SourceItem> retrieveSources(String question) {
        Map<String, RankedSource> found = new LinkedHashMap<>();
        for (String term : extractSearchTerms(question)) {
            if (isGenericTerm(term) && hasHighConfidenceSource(found)) {
                continue;
            }
            for (AIKnowledgeDoc doc : safeSearch("knowledge", () -> knowledgeDocMapper.searchForAi(term, 3))) {
                AskResponseVO.SourceItem item = source("FAQ".equals(doc.getDocType()) ? "faq" : doc.getDocType().toLowerCase(Locale.ROOT),
                        doc.getRefId() != null ? doc.getRefId() : doc.getId(),
                        doc.getTitle(),
                        doc.getDocType(),
                        doc.getContent(),
                        null);
                addSource(found, item, scoreSource(question, term, item));
            }
            for (PoiSpot poi : safeSearch("poi", () -> poiSpotMapper.searchForAi(term, 4))) {
                AskResponseVO.SourceItem item = source("poi", poi.getId(), poi.getName(), poi.getCategoryName(),
                        joinNonBlank(poi.getShortIntro(), poi.getShortAddress(), poi.getPriceLabel(), poi.getPlayTime()),
                        "/pages/poi-detail/poi-detail?id=" + poi.getId());
                addSource(found, item, scoreSource(question, term, item));
            }
            for (Activity activity : safeSearch("activity", () -> activityMapper.searchForAi(term, 3))) {
                AskResponseVO.SourceItem item = source("activity", activity.getId(), activity.getTitle(), activity.getVenueName(),
                        joinNonBlank(activity.getDescription(), activity.getFeeHint(), activity.getTrafficTip()),
                        "/pages/activity-detail/activity-detail?id=" + activity.getId());
                addSource(found, item, scoreSource(question, term, item));
            }
            for (Strategy strategy : safeSearch("strategy", () -> strategyMapper.searchForAi(term, 3))) {
                AskResponseVO.SourceItem item = source("strategy", strategy.getId(), strategy.getTitle(), strategy.getTag(),
                        joinNonBlank(strategy.getSummary(), strategy.getContent()),
                        "/pages/strategy-detail/strategy-detail?id=" + strategy.getId());
                addSource(found, item, scoreSource(question, term, item));
            }
            if (found.size() >= MAX_CONTEXT_ITEMS && hasHighConfidenceSource(found)) {
                break;
            }
        }

        if (found.isEmpty() && shouldUseDiscoveryFallback(question)) {
            for (PoiSpot poi : safeSearch("poi-discovery", () -> poiSpotMapper.searchForAi(null, 4))) {
                AskResponseVO.SourceItem item = source("poi", poi.getId(), poi.getName(), poi.getCategoryName(),
                        joinNonBlank(poi.getShortIntro(), poi.getShortAddress(), poi.getPriceLabel(), poi.getPlayTime()),
                        "/pages/poi-detail/poi-detail?id=" + poi.getId());
                addSource(found, item, 12);
            }
        }
        int threshold = hasHighConfidenceSource(found) ? 35 : 12;
        return found.values().stream()
                .filter(row -> row.score() >= threshold)
                .sorted(Comparator.comparingInt(RankedSource::score).reversed())
                .map(RankedSource::item)
                .limit(MAX_CONTEXT_ITEMS)
                .toList();
    }

    private <T> List<T> safeSearch(String sourceName, Supplier<List<T>> supplier) {
        try {
            List<T> rows = supplier.get();
            return rows == null ? List.of() : rows;
        } catch (RuntimeException e) {
            log.warn("AI source search skipped: {}", sourceName, e);
            return List.of();
        }
    }

    private Set<String> extractSearchTerms(String question) {
        String q = question.replaceAll("[\\s，。！？、,.!?：:；;（）()【】\\[\\]\"']", "");
        Set<String> terms = new LinkedHashSet<>();
        List<String> domainTerms = List.of(
                "东湖", "黄鹤楼", "江汉路", "户部巷", "武汉大学", "樱花", "湖北省博物馆", "省博",
                "美食", "小吃", "酒店", "民宿", "博物馆", "公园", "演出", "活动", "攻略",
                "亲子", "情侣", "周末", "夜游", "门票", "交通", "路线", "打卡", "热门"
        );
        for (String term : domainTerms) {
            if (question.contains(term)) {
                terms.add(term);
            }
        }
        if (terms.isEmpty()) {
            if (q.length() <= 12) {
                terms.add(q);
            } else {
                terms.add(q.substring(0, Math.min(q.length(), 8)));
            }
        }
        if (terms.isEmpty() && (question.contains("推荐") || question.contains("哪里") || question.contains("什么") || question.contains("怎么玩"))) {
            terms.add("");
        }
        return terms;
    }

    private boolean shouldUseDiscoveryFallback(String question) {
        return question.contains("推荐")
                || question.contains("怎么玩")
                || question.contains("路线")
                || question.contains("行程")
                || question.contains("周末")
                || question.contains("亲子")
                || question.contains("美食")
                || question.contains("小吃");
    }

    private boolean isGenericTerm(String term) {
        return term == null
                || term.isBlank()
                || List.of("美食", "小吃", "酒店", "民宿", "博物馆", "公园", "演出", "活动", "攻略", "路线", "热门").contains(term);
    }

    private boolean hasHighConfidenceSource(Map<String, RankedSource> sources) {
        return sources.values().stream().anyMatch(row -> row.score() >= 80);
    }

    private int scoreSource(String question, String term, AskResponseVO.SourceItem item) {
        String q = normalizeSearchText(question);
        String t = normalizeSearchText(term);
        String title = normalizeSearchText(item.getTitle());
        String subtitle = normalizeSearchText(item.getSubtitle());
        String snippet = normalizeSearchText(item.getSnippet());
        int score = 0;
        if (!title.isBlank() && (q.contains(title) || title.contains(q))) {
            score += 110;
        }
        if (!t.isBlank()) {
            if (title.contains(t)) {
                score += 70;
            }
            if (subtitle.contains(t)) {
                score += 35;
            }
            if (snippet.contains(t)) {
                score += 22;
            }
        }
        if ("poi".equals(item.getType()) && (question.contains("景点") || question.contains("地点") || question.contains("哪里"))) {
            score += 12;
        }
        if ("activity".equals(item.getType()) && (question.contains("活动") || question.contains("本周") || question.contains("周末"))) {
            score += 18;
        }
        if ("strategy".equals(item.getType()) && (question.contains("攻略") || question.contains("路线") || question.contains("行程"))) {
            score += 18;
        }
        if (isGenericTerm(term) && score < 80) {
            score -= 8;
        }
        return Math.max(score, 0);
    }

    private String normalizeSearchText(String text) {
        if (text == null) {
            return "";
        }
        return text.toLowerCase(Locale.ROOT)
                .replaceAll("[\\s，。！？、,.!?：:；;（）()【】\\[\\]\"']", "")
                .trim();
    }

    private String generateAnswer(String question, List<AIMessage> history, List<AskResponseVO.SourceItem> sources) {
        String realtimeAnswer = answerRealtimeQuestion(question);
        if (realtimeAnswer != null) {
            return realtimeAnswer;
        }
        if (openAIProperties.isEnabled() && !openAIProperties.getApiKey().isBlank()) {
            return callOpenAICompatible(question, history, sources);
        }
        if (dashScopeProperties.isEnabled() && !dashScopeProperties.getApiKey().isBlank()) {
            return callOpenAICompatible(question, history, sources);
        }
        log.info("No LLM provider configured, using local travel assistant fallback");
        return generateLocalAnswer(question, sources);
    }

    private String answerRealtimeQuestion(String question) {
        boolean asksDate = containsAny(question, List.of("今天的日期", "今天日期", "今天几号", "今天是几号", "今天星期", "今天是什么日子",
                "当前日期", "现在日期", "日期是什么", "几月几日", "星期几"));
        boolean asksWeather = containsAny(question, List.of("天气", "气温", "温度", "下雨吗", "会不会下雨", "会下雨", "热不热", "冷不冷", "穿什么"))
                && containsAny(question, List.of("武汉", "今天", "现在", "当前", "实时", "此刻", "明天", "本周", "最近", "这几天"));
        if (!asksDate && !asksWeather) {
            return null;
        }

        StringBuilder answer = new StringBuilder();
        if (asksDate) {
            answer.append("今天是").append(today().format(DATE_FORMATTER)).append("。");
        }
        if (asksWeather) {
            if (answer.length() > 0) {
                answer.append("\n\n");
            }
            answer.append("我目前没有接入实时天气接口，不能直接判断武汉此刻的天气，也不会用旧数据猜测。建议出行前查看手机天气、中国天气网或气象部门实时预报。");
            answer.append("\n\n如果天气晴好，可以优先安排东湖、江滩、黄鹤楼这类户外点位；如果下雨或降温，建议把湖北省博物馆、武汉美术馆、商圈、剧场等室内行程放到前面。你也可以把实时天气发给我，我再帮你调整路线。");
        }
        return answer.toString();
    }

    @SuppressWarnings("unchecked")
    private String callOpenAICompatible(String question, List<AIMessage> history, List<AskResponseVO.SourceItem> sources) {
        try {
            String url = openAIProperties.getBaseUrl() + "/chat/completions";
            String apiKey = !openAIProperties.getApiKey().isBlank()
                    ? openAIProperties.getApiKey()
                    : dashScopeProperties.getApiKey();
            String model = resolveModelName();

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);

            List<Map<String, String>> messages = new ArrayList<>();
            messages.add(Map.of("role", "system", "content", buildSystemPrompt()));
            messages.add(Map.of("role", "system", "content", buildContextBlock(sources)));
            for (AIMessage msg : recentHistory(history)) {
                if ("user".equals(msg.getRole()) || "assistant".equals(msg.getRole())) {
                    messages.add(Map.of("role", msg.getRole(), "content", msg.getContent()));
                }
            }
            messages.add(Map.of("role", "user", "content", question));

            Map<String, Object> body = new LinkedHashMap<>();
            body.put("model", model);
            body.put("messages", messages);
            body.put("max_tokens", openAIProperties.getMaxTokens());
            body.put("temperature", openAIProperties.getTemperature());

            ResponseEntity<Map> response = restTemplate.postForEntity(url, new HttpEntity<>(body, headers), Map.class);
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                List<Map<String, Object>> choices = (List<Map<String, Object>>) response.getBody().get("choices");
                if (choices != null && !choices.isEmpty()) {
                    Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
                    String content = message == null ? null : (String) message.get("content");
                    if (content != null && !content.isBlank()) {
                        return content.trim();
                    }
                }
            }
        } catch (Exception e) {
            log.error("AI provider request failed, falling back to local answer", e);
        }
        return generateLocalAnswer(question, sources);
    }

    private String generateLocalAnswer(String question, List<AskResponseVO.SourceItem> sources) {
        StringBuilder answer = new StringBuilder();
        answer.append("我先按当前库里的武汉文旅数据给你一个可执行建议。");
        if (!sources.isEmpty()) {
            answer.append("\n\n推荐你重点看：");
            for (int i = 0; i < Math.min(3, sources.size()); i++) {
                AskResponseVO.SourceItem s = sources.get(i);
                answer.append("\n").append(i + 1).append(". ").append(s.getTitle());
                if (notBlank(s.getSubtitle())) {
                    answer.append("（").append(s.getSubtitle()).append("）");
                }
                if (notBlank(s.getSnippet())) {
                    answer.append("：").append(truncate(s.getSnippet(), 72));
                }
            }
        }

        if (question.contains("路线") || question.contains("一天") || question.contains("行程")) {
            answer.append("\n\n行程上可以按“上午核心景点，中午就近用餐，下午补一个博物馆/公园，晚上去江边或商圈”的节奏安排。时间紧就少换区，优先把相邻地点串起来。");
        } else if (question.contains("美食") || question.contains("吃")) {
            answer.append("\n\n吃饭建议避开最拥挤的整点饭口，先选一个主目的地，再在周边找小吃或正餐；热干面、豆皮、鸭脖、藕汤都适合放进清单。");
        } else if (question.contains("门票") || question.contains("价格")) {
            answer.append("\n\n门票、预约和开放时间可能变化，出发前请以景区或场馆当天公告为准；如果页面里有票价/费用提示，我会优先参考库内记录。");
        } else {
            answer.append("\n\n如果你告诉我出行天数、同行人群和住在哪一片，我可以继续帮你收敛成更具体的路线。");
        }
        return answer.toString();
    }

    private String buildSystemPrompt() {
        String currentDate = today().format(DATE_FORMATTER);
        return """
                当前日期：%s（Asia/Shanghai）。
                你是武汉文旅小程序里的 AI 智能问答助手。回答要求：
                1. 使用简体中文，语气自然、明确、亲切。
                2. 优先依据“本地知识上下文”回答；不确定的信息要说明需要以官方当天公告为准。
                3. 尽量给出可执行建议，例如路线顺序、适合人群、预计耗时、注意事项。
                4. 不要编造门票、开放时间、交通管制、活动日期等高时效信息。
                5. 回答控制在 3 到 6 段，必要时用编号。
                6. 遇到今天、明天、本周、天气、开放时间、活动状态等实时问题时，必须使用上面的当前日期；没有实时数据时要明确说明无法实时确认，并给出可替代的出行建议。
                """.formatted(currentDate);
    }

    private String buildContextBlock(List<AskResponseVO.SourceItem> sources) {
        StringBuilder sb = new StringBuilder("本地知识上下文，供回答参考：\n");
        if (sources.isEmpty()) {
            sb.append("暂无直接命中的本地资料。");
            return sb.toString();
        }
        for (int i = 0; i < sources.size(); i++) {
            AskResponseVO.SourceItem s = sources.get(i);
            sb.append(i + 1).append(". [").append(s.getType()).append("] ")
                    .append(s.getTitle());
            if (notBlank(s.getSubtitle())) {
                sb.append(" / ").append(s.getSubtitle());
            }
            if (notBlank(s.getSnippet())) {
                sb.append("：").append(truncate(s.getSnippet(), 180));
            }
            sb.append("\n");
        }
        return sb.toString();
    }

    private List<AIMessage> recentHistory(List<AIMessage> history) {
        if (history == null || history.isEmpty()) {
            return List.of();
        }
        int from = Math.max(0, history.size() - MAX_HISTORY_ITEMS);
        return history.subList(from, history.size());
    }

    private List<String> buildFollowUps(String question, List<AskResponseVO.SourceItem> sources) {
        List<String> followUps = new ArrayList<>();
        if (question.contains("路线") || question.contains("行程")) {
            followUps.add("帮我把路线改成半日游");
            followUps.add("这条路线适合亲子吗");
        } else if (question.contains("美食") || question.contains("吃")) {
            followUps.add("附近还有什么景点可以顺路去");
            followUps.add("帮我安排一条美食打卡路线");
        } else {
            followUps.add("帮我做一日游路线");
            followUps.add("有哪些适合拍照的地方");
        }
        if (!sources.isEmpty()) {
            followUps.add("详细介绍一下" + sources.get(0).getTitle());
        }
        return followUps.stream().limit(3).toList();
    }

    private AskResponseVO.SourceItem source(String type, Long id, String title, String subtitle, String snippet, String path) {
        AskResponseVO.SourceItem item = new AskResponseVO.SourceItem();
        item.setType(type);
        item.setId(id);
        item.setTitle(title);
        item.setSubtitle(subtitle);
        item.setSnippet(truncate(cleanText(snippet), 96));
        item.setPath(path);
        return item;
    }

    private void addSource(Map<String, RankedSource> found, AskResponseVO.SourceItem item, int score) {
        if (item.getId() == null || !notBlank(item.getTitle())) {
            return;
        }
        String key = item.getType() + ":" + item.getId();
        RankedSource existing = found.get(key);
        if (existing == null || score > existing.score()) {
            found.put(key, new RankedSource(item, score));
        }
    }

    private record RankedSource(AskResponseVO.SourceItem item, int score) {
    }

    private String toJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException e) {
            return "[]";
        }
    }

    private String resolveModelName() {
        if (openAIProperties.isEnabled() && !openAIProperties.getModel().isBlank()) {
            return openAIProperties.getModel();
        }
        if (dashScopeProperties.isEnabled() && !dashScopeProperties.getModel().isBlank()) {
            return dashScopeProperties.getModel();
        }
        return MODEL_FALLBACK;
    }

    private String normalizeTitle(String title) {
        String t = title == null ? "" : title.trim();
        if (t.isBlank()) {
            return "新对话";
        }
        return truncate(t.replaceAll("\\s+", " "), 24);
    }

    private String joinNonBlank(String... parts) {
        List<String> values = new ArrayList<>();
        for (String part : parts) {
            if (notBlank(part)) {
                values.add(part.trim());
            }
        }
        return String.join("；", values);
    }

    private String cleanText(String text) {
        if (text == null) {
            return "";
        }
        return text.replaceAll("<[^>]+>", "")
                .replace("&nbsp;", " ")
                .replaceAll("\\s+", " ")
                .trim();
    }

    private String truncate(String text, int max) {
        if (text == null || text.length() <= max) {
            return text;
        }
        return text.substring(0, max) + "...";
    }

    private boolean notBlank(String value) {
        return value != null && !value.isBlank();
    }

    private boolean containsAny(String text, List<String> keywords) {
        if (text == null || text.isBlank()) {
            return false;
        }
        return keywords.stream().anyMatch(text::contains);
    }

    private LocalDate today() {
        return LocalDate.now(APP_ZONE);
    }
}
