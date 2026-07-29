import api from '../../services/api';
import { formatDisplayTime } from '../../utils/datetime';

type Role = 'user' | 'assistant';

interface SourceItem {
  type: string;
  typeLabel?: string;
  id: number;
  title: string;
  subtitle?: string;
  snippet?: string;
  path?: string;
  clickable?: boolean;
}

interface Message {
  id: number;
  role: Role;
  content: string;
  sources?: SourceItem[];
  followUpQuestions?: string[];
  feedback?: number;
  displayTime?: string;
}

interface Conversation {
  id: number;
  title: string;
  updatedAt?: string;
  displayTime?: string;
}

const defaultQuestions = [
  '武汉第一次来，怎么玩一天最顺路？',
  '东湖和黄鹤楼怎么安排不绕路？',
  '本周有哪些适合拍照打卡的活动？',
  '推荐几条适合亲子的武汉路线',
  '武汉有哪些值得专门去吃的美食？',
  '下雨天在武汉适合去哪里？'
];

const questionGroups = [
  {
    title: '路线规划',
    icon: '线',
    questions: ['帮我做一条武汉一日游路线', '晚上到武汉还能去哪玩', '周末两天怎么玩不绕路']
  },
  {
    title: '吃喝玩乐',
    icon: '食',
    questions: ['武汉有哪些值得吃的小吃', '东湖附近有什么顺路美食', '适合拍照打卡的地方有哪些']
  },
  {
    title: '亲子朋友',
    icon: '伴',
    questions: ['适合亲子的一日游路线', '朋友来武汉我该带他去哪', '不太累的 Citywalk 怎么走']
  }
];

const ENTER_SUBMIT_LOCK_MS = 260;
const AI_PENDING_QUESTION_KEY = 'aiPendingQuestion';
let enterSendLocked = false;
let enterSubmitSnapshot = '';

function stripTrailingEnter(value: string) {
  return value.replace(/\r?\n$/, '');
}

Page({
  data: {
    messages: [] as Message[],
    conversations: [] as Conversation[],
    inputValue: '',
    canSend: false,
    quickQuestions: defaultQuestions,
    questionGroups,
    loading: false,
    loadingHistory: false,
    historyOpen: false,
    scrollTo: '',
    keyboardHeight: 0,
    conversationId: null as number | null,
    currentTitle: 'AI 智能问答'
  },

  onLoad() {
    this.loadQuickQuestions();
    this.loadConversations();
    this.consumePendingQuestion();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 2, hidden: false });
    }
    this.loadConversations();
    this.consumePendingQuestion();
  },

  consumePendingQuestion() {
    const pending = String(wx.getStorageSync(AI_PENDING_QUESTION_KEY) || '').trim();
    if (!pending || this.data.loading) return;
    wx.removeStorageSync(AI_PENDING_QUESTION_KEY);
    this.setData({
      inputValue: pending,
      canSend: true,
      historyOpen: false,
    });
    this.sendMessage();
  },

  async loadQuickQuestions() {
    try {
      const questions = await api.getQuickQuestions();
      this.setData({ quickQuestions: questions && questions.length ? questions : defaultQuestions });
    } catch (e) {
      this.setData({ quickQuestions: defaultQuestions });
    }
  },

  async loadConversations() {
    try {
      const rows = await api.getConversations(1, 20);
      const conversations = (rows || []).map((item: Conversation) => ({
        ...item,
        displayTime: formatDisplayTime(item.updatedAt)
      }));
      this.setData({ conversations });
    } catch (e) {
      this.setData({ conversations: [] });
    }
  },

  onInput(e: WechatMiniprogram.Input) {
    const value = e.detail.value || '';
    if (enterSendLocked && stripTrailingEnter(value).trim() === enterSubmitSnapshot.trim()) {
      this.setData({
        inputValue: '',
        canSend: false
      });
      return;
    }
    this.setData({
      inputValue: value,
      canSend: !!value.trim()
    });
  },

  onInputKeydown(e: any) {
    const detail = e?.detail || {};
    const keyCode = Number(detail.keyCode || detail.which || e?.keyCode || e?.which || 0);
    const key = detail.key || detail.code || e?.key || e?.code;
    const isEnter = keyCode === 13 || key === 'Enter' || key === 'NumpadEnter';
    const isShiftEnter = !!(detail.shiftKey || e?.shiftKey);
    if (!isEnter || isShiftEnter) {
      return true;
    }

    if (enterSendLocked) {
      return false;
    }
    enterSendLocked = true;
    enterSubmitSnapshot = this.data.inputValue;
    this.sendMessage();
    setTimeout(() => {
      enterSendLocked = false;
      enterSubmitSnapshot = '';
    }, ENTER_SUBMIT_LOCK_MS);
    return false;
  },

  useQuickQuestion(e: WechatMiniprogram.TouchEvent) {
    const text = String(e.currentTarget.dataset.text || '');
    if (!text) return;
    this.setData({ inputValue: text, canSend: true });
    this.sendMessage();
  },

  async sendMessage() {
    const question = this.data.inputValue.replace(/\r\n/g, '\n').trim();
    if (!question || this.data.loading) return;
    const isFirstQuestionInChat = !this.data.conversationId && this.data.messages.length === 0;

    const userMsg: Message = {
      id: Date.now(),
      role: 'user',
      content: question,
      displayTime: '刚刚'
    };

    const pendingMessages = [...this.data.messages, userMsg];
    this.setData({
      messages: pendingMessages,
      inputValue: '',
      canSend: false,
      loading: true,
      scrollTo: `msg-${userMsg.id}`
    });

    try {
      const res = await api.askAI(question, this.data.conversationId || undefined);
      const aiMsg: Message = {
        id: res.messageId || Date.now() + 1,
        role: 'assistant',
        content: res.answer || '我暂时没有组织好答案，请换个问法再试一次。',
        sources: this.normalizeSources(res.sources || []),
        followUpQuestions: res.followUpQuestions || [],
        feedback: 0,
        displayTime: '刚刚'
      };

      this.setData({
        messages: [...pendingMessages, aiMsg],
        conversationId: res.conversationId,
        currentTitle: isFirstQuestionInChat ? this.formatTitle(question) : this.data.currentTitle,
        scrollTo: `msg-${aiMsg.id}`
      });
      this.loadConversations();
    } catch (err: any) {
      const errorMsg: Message = {
        id: Date.now() + 2,
        role: 'assistant',
        content: err?.message || err?.messageText || 'AI 回答失败，请稍后再试。',
        displayTime: '刚刚'
      };
      this.setData({ messages: [...pendingMessages, errorMsg], scrollTo: `msg-${errorMsg.id}` });
    } finally {
      this.setData({ loading: false });
    }
  },

  formatTitle(text: string) {
    const normalized = text.replace(/\s+/g, ' ').trim();
    return normalized.length > 18 ? `${normalized.slice(0, 18)}...` : normalized || 'AI 智能问答';
  },

  onInputFocus(e: WechatMiniprogram.InputFocus) {
    const height = Number(e.detail?.height) || 0;
    this.setData({ keyboardHeight: height });
  },

  onInputBlur() {
    this.setData({ keyboardHeight: 0 });
  },

  async openConversation(e: WechatMiniprogram.TouchEvent) {
    const id = Number(e.currentTarget.dataset.id);
    if (!id || this.data.loadingHistory) return;
    this.setData({ loadingHistory: true });
    try {
      const rows = await api.getMessages(id, 1, 80);
      const messages = (rows || []).map((row: any) => this.normalizeMessage(row));
      const conv = this.data.conversations.find((item) => item.id === id);
      this.setData({
        conversationId: id,
        messages,
        historyOpen: false,
        currentTitle: conv?.title || 'AI 智能问答',
        scrollTo: messages.length ? `msg-${messages[messages.length - 1].id}` : ''
      });
    } catch (e) {
      wx.showToast({ title: '历史记录加载失败', icon: 'none' });
    } finally {
      this.setData({ loadingHistory: false });
    }
  },

  normalizeMessage(row: any): Message {
    let sources: SourceItem[] = [];
    if (row.sources) {
      try {
        sources = typeof row.sources === 'string' ? JSON.parse(row.sources) : row.sources;
      } catch (e) {
        sources = [];
      }
    }
    return {
      id: Number(row.id || Date.now()),
      role: row.role === 'user' ? 'user' : 'assistant',
      content: row.content || '',
      sources: this.normalizeSources(sources),
      feedback: row.feedback || 0,
      displayTime: formatDisplayTime(row.createdAt)
    };
  },

  normalizeSources(rows: any[]): SourceItem[] {
    const labels: Record<string, string> = {
      poi: '地点',
      activity: '活动',
      strategy: '攻略',
      faq: '知识',
      stat: '数据'
    };
    return (rows || []).map((source) => {
      const type = String(source.type || '').toLowerCase();
      const path = String(source.path || '');
      return {
        ...source,
        type,
        typeLabel: labels[type] || source.type || '来源',
        clickable: !!path,
        path
      };
    });
  },

  newChat() {
    this.setData({
      messages: [],
      inputValue: '',
      canSend: false,
      conversationId: null,
      currentTitle: 'AI 智能问答',
      historyOpen: false,
      scrollTo: ''
    });
  },

  toggleHistory() {
    this.setData({ historyOpen: !this.data.historyOpen });
  },

  closeHistory() {
    this.setData({ historyOpen: false });
  },

  async archiveCurrent() {
    if (!this.data.conversationId) {
      this.newChat();
      return;
    }
    const id = this.data.conversationId;
    wx.showModal({
      title: '归档当前对话',
      content: '归档后会从历史列表中隐藏，但不会影响继续开启新对话。',
      confirmText: '归档',
      success: async (res) => {
        if (!res.confirm) return;
        try {
          await api.archiveConversation(id);
          wx.showToast({ title: '已归档', icon: 'success' });
          this.newChat();
          this.loadConversations();
        } catch (e) {
          wx.showToast({ title: '归档失败', icon: 'none' });
        }
      }
    });
  },

  copyMessage(e: WechatMiniprogram.TouchEvent) {
    const content = String(e.currentTarget.dataset.content || '');
    if (!content) return;
    wx.setClipboardData({ data: content });
  },

  async submitFeedback(e: WechatMiniprogram.TouchEvent) {
    const messageId = Number(e.currentTarget.dataset.id);
    const feedback = Number(e.currentTarget.dataset.feedback);
    if (!messageId) return;
    try {
      await api.submitAIFeedback(messageId, feedback);
      const messages = this.data.messages.map((msg) => (
        msg.id === messageId ? { ...msg, feedback } : msg
      ));
      this.setData({ messages });
      if (feedback < 0) {
        this.askForBetterAnswer(messageId);
        return;
      }
      wx.showToast({ title: '感谢反馈，已记录', icon: 'none' });
    } catch (e) {
      wx.showToast({ title: '反馈提交失败', icon: 'none' });
    }
  },

  askForBetterAnswer(messageId: number) {
    if (this.data.loading) {
      wx.showToast({ title: '请等当前回答完成', icon: 'none' });
      return;
    }
    const idx = this.data.messages.findIndex((msg) => msg.id === messageId);
    const previousUser = idx > 0
      ? [...this.data.messages.slice(0, idx)].reverse().find((msg) => msg.role === 'user')
      : null;
    const baseQuestion = previousUser?.content || '刚才的问题';
    const retryPrompt = `上一条回答还不够好，请重新回答并尽量更具体、来源更准确：${baseQuestion}`;
    this.setData({
      inputValue: retryPrompt,
      canSend: true
    });
    wx.showToast({ title: '正在重新组织回答', icon: 'none' });
    this.sendMessage();
  },

  openSource(e: WechatMiniprogram.TouchEvent) {
    const path = String(e.currentTarget.dataset.path || '');
    if (!path) {
      wx.showToast({ title: '暂无可跳转页面', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: path });
  }
});
