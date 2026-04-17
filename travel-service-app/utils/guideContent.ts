/** 攻略正文：以 Markdown 风格「## 小节标题」分段，段内用空行分段落 */

export type GuideSection = { title: string; paragraphs: string[] };

export function parseGuideMarkdown(raw: string | null | undefined): {
  leadParagraphs: string[];
  sections: GuideSection[];
} {
  const text = (raw || '').replace(/\r\n/g, '\n').trim();
  if (!text) return { leadParagraphs: [], sections: [] };
  const chunks = text.split(/\n(?=## )/);
  const leadParagraphs: string[] = [];
  const sections: GuideSection[] = [];
  for (const chunk of chunks) {
    const c = chunk.trim();
    if (!c) continue;
    if (c.startsWith('## ')) {
      const firstNl = c.indexOf('\n');
      const title = firstNl === -1 ? c.slice(3).trim() : c.slice(3, firstNl).trim();
      const body = firstNl === -1 ? '' : c.slice(firstNl + 1).trim();
      const paragraphs = body ? body.split(/\n\n+/).map((p) => p.trim()).filter(Boolean) : [];
      if (title || paragraphs.length) sections.push({ title, paragraphs });
    } else {
      leadParagraphs.push(...c.split(/\n\n+/).map((p) => p.trim()).filter(Boolean));
    }
  }
  return { leadParagraphs, sections };
}
