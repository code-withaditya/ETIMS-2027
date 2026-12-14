import fs from 'fs';
import path from 'path';
import { pool as db } from '../src/db/databasePg';

interface KnowledgeRecord {
  id: string;
  title: string;
  category: 'Dates' | 'Fees' | 'Venue' | 'Tracks' | 'Rules' | 'FAQs' | 'Custom Notes';
  content: string;
  isActive: boolean;
  source: 'Custom' | 'Brochure';
  updatedBy: string;
  createdAt: string;
}

function mapCategory(rawCat: string): KnowledgeRecord['category'] {
  const c = rawCat.toUpperCase().trim();
  if (c.includes('VENUE')) return 'Venue';
  if (c.includes('TRACK')) return 'Tracks';
  if (c.includes('DATE')) return 'Dates';
  if (c.includes('FEE')) return 'Fees';
  if (c.includes('RULE')) return 'Rules';
  if (c.includes('FAQ')) return 'FAQs';
  return 'Custom Notes';
}

function parseMarkdownFile(filePath: string) {
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, 'utf8');
  const lines = raw.split(/\r?\n/);

  let currentCategory = 'FAQs';
  let currentTitle = '';
  let currentParagraphs: string[] = [];
  const records: { title: string; category: KnowledgeRecord['category']; content: string }[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('## [CATEGORY:')) {
      if (currentTitle && currentParagraphs.length > 0) {
        records.push({
          title: currentTitle,
          category: mapCategory(currentCategory),
          content: currentParagraphs.join('\n').trim()
        });
        currentParagraphs = [];
      }
      const match = trimmed.match(/##\s*\[CATEGORY:\s*([^\]]+)\]\s*(.*)/);
      if (match) {
        currentCategory = match[1].trim();
        currentTitle = match[2].trim();
      }
    } else if (trimmed === '---') {
      // ignore
    } else if (currentTitle) {
      if (trimmed !== '') {
        currentParagraphs.push(trimmed);
      } else if (currentParagraphs.length > 0 && currentParagraphs[currentParagraphs.length - 1] !== '') {
        currentParagraphs.push('');
      }
    }
  }

  if (currentTitle && currentParagraphs.length > 0) {
    records.push({
      title: currentTitle,
      category: mapCategory(currentCategory),
      content: currentParagraphs.join('\n').trim()
    });
  }

  return records;
}

async function seedAiKnowledge() {
  const client = await db.connect();
  try {
    console.log('[Seed AI Knowledge] Starting database seed for AI knowledge records...');

    // Ensure site_settings table exists
    await client.query(`
      CREATE TABLE IF NOT EXISTS site_settings (
        key TEXT PRIMARY KEY,
        value_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `);

    // Fetch existing custom entries from site_settings (key = 'ai_knowledge_custom')
    const res = await client.query("SELECT value_json FROM site_settings WHERE key = 'ai_knowledge_custom'");
    let existingEntries: KnowledgeRecord[] = [];
    if (res.rows.length > 0 && res.rows[0].value_json) {
      try {
        existingEntries = JSON.parse(res.rows[0].value_json);
      } catch {
        existingEntries = [];
      }
    }

    const kbFile = path.resolve(process.cwd(), '../docs/ai-training/ETIMS2027_AI_Knowledge_Base.md');
    const webFile = path.resolve(process.cwd(), '../docs/ai-training/website-help.md');

    const parsedKb = parseMarkdownFile(kbFile);
    const parsedWeb = parseMarkdownFile(webFile);
    const allParsed = [...parsedKb, ...parsedWeb];

    console.log(`[Seed AI Knowledge] Parsed ${parsedKb.length} KB records and ${parsedWeb.length} Website Help records.`);

    let inserted = 0;
    let updated = 0;
    let skipped = 0;

    const now = new Date().toISOString();

    for (const p of allParsed) {
      const idx = existingEntries.findIndex(e => e.title.toLowerCase() === p.title.toLowerCase());
      if (idx >= 0) {
        // Update content and category if changed, preserve ID and creation date
        existingEntries[idx].content = p.content;
        existingEntries[idx].category = p.category;
        existingEntries[idx].updatedBy = 'Official Seed Script';
        updated++;
      } else {
        const newRecord: KnowledgeRecord = {
          id: `CK-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          title: p.title,
          category: p.category,
          content: p.content,
          isActive: true,
          source: 'Brochure',
          updatedBy: 'Official Seed Script',
          createdAt: now
        };
        existingEntries.push(newRecord);
        inserted++;
      }
    }

    await client.query(
      `INSERT INTO site_settings (key, value_json, updated_at) VALUES ('ai_knowledge_custom', $1, $2)
       ON CONFLICT (key) DO UPDATE SET value_json = EXCLUDED.value_json, updated_at = EXCLUDED.updated_at`,
      [JSON.stringify(existingEntries), now]
    );

    console.log(`[Seed AI Knowledge] Summary: Inserted = ${inserted}, Updated = ${updated}, Skipped = ${skipped}. Total records = ${existingEntries.length}`);
  } catch (err) {
    console.error('[Seed AI Knowledge Error]', err);
    throw err;
  } finally {
    client.release();
    process.exit(0);
  }
}

seedAiKnowledge();
