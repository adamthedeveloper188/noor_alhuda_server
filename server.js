'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const web = require('./web');

const SLUG_ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz';
const MILESTONES = [25, 50, 75, 100];
const MAX_EVENTS_PER_BATCH = 100;
const MAX_DELTA_PER_EVENT = 100;
const RATE_WINDOW_MS = 60_000;

class HttpError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code || 'error';
  }
}

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

function randomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('base64url');
}

function newId() {
  return crypto.randomUUID();
}

function makeSlug() {
  let out = '';
  for (let i = 0; i < 10; i++) out += SLUG_ALPHABET[crypto.randomInt(0, SLUG_ALPHABET.length)];
  return out;
}

function cleanText(value, max, { multiline = false } = {}) {
  if (value == null) return '';
  let out = String(value);
  out = multiline
    ? out.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    : out.replace(/[\u0000-\u001F\u007F]/g, ' ');
  out = out.replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').trim();
  if (out.length > max) out = out.slice(0, max).trim();
  return out;
}

function parseBearer(req) {
  const auth = req.headers.authorization || '';
  if (auth.toLowerCase().startsWith('bearer ')) return auth.slice(7).trim();
  const header = req.headers['x-owner-token'];
  return header ? String(header).trim() : '';
}

function loadLibrary(libraryPath) {
  const rows = JSON.parse(fs.readFileSync(libraryPath, 'utf8'));
  const byId = new Map();
  const categories = [];
  for (const row of rows) {
    if (!byId.has(row.id)) byId.set(row.id, row);
    if (!categories.some((c) => c.id === row.category)) categories.push({ id: row.category, name: row.category });
  }
  return { rows, byId, categories };
}

function createApp(options = {}) {
  const rootDir = __dirname;
  const dbPath = options.dbPath || process.env.DB_PATH || path.join(rootDir, 'data', 'noor.db');
  const publicBaseUrl = (options.publicBaseUrl || process.env.PUBLIC_BASE_URL || '').replace(/\/+$/, '');
  const library = loadLibrary(options.libraryPath || path.join(rootDir, 'library.json'));
  const testMode = Boolean(options.testMode);
  const rateBuckets = new Map();

  if (dbPath !== ':memory:') fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA busy_timeout = 5000;');
  db.exec(`
    CREATE TABLE IF NOT EXISTS campaigns (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      owner_token_hash TEXT NOT NULL,
      title TEXT NOT NULL,
      creator_name TEXT NOT NULL,
      dedication_name TEXT NOT NULL,
      dedication_message TEXT NOT NULL DEFAULT '',
      dhikr_id TEXT NOT NULL,
      dhikr_title TEXT NOT NULL,
      dhikr_text TEXT NOT NULL,
      dhikr_meaning TEXT NOT NULL DEFAULT '',
      dhikr_source TEXT NOT NULL DEFAULT '',
      target INTEGER NOT NULL CHECK (target > 0),
      notify_participation INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'active',
      total_count INTEGER NOT NULL DEFAULT 0,
      participant_count INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      completed_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS participants (
      id TEXT PRIMARY KEY,
      campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL,
      display_name TEXT NOT NULL DEFAULT '',
      count INTEGER NOT NULL DEFAULT 0,
      first_tap_notified INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_participants_campaign ON participants(campaign_id);
    CREATE TABLE IF NOT EXISTS contribution_events (
      event_id TEXT PRIMARY KEY,
      campaign_id TEXT NOT NULL,
      participant_id TEXT NOT NULL,
      delta INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_events_campaign ON contribution_events(campaign_id, created_at DESC);
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      campaign_id TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      read_at INTEGER
    );
    CREATE INDEX IF NOT EXISTS idx_notifications_campaign ON notifications(campaign_id, created_at DESC);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_notifications_milestone
      ON notifications(campaign_id, type)
      WHERE type IN ('milestone_25','milestone_50','milestone_75','milestone_100');
  `);

  const q = {
    campaignBySlug: db.prepare('SELECT * FROM campaigns WHERE slug = ?'),
    campaignById: db.prepare('SELECT * FROM campaigns WHERE id = ?'),
    campaignBySlugExists: db.prepare('SELECT 1 AS ok FROM campaigns WHERE slug = ?'),
    insertCampaign: db.prepare(`INSERT INTO campaigns
      (id, slug, owner_token_hash, title, creator_name, dedication_name, dedication_message,
       dhikr_id, dhikr_title, dhikr_text, dhikr_meaning, dhikr_source, target,
       notify_participation, status, total_count, participant_count, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', 0, 0, ?)`),
    participantById: db.prepare('SELECT * FROM participants WHERE id = ?'),
    insertParticipant: db.prepare(`INSERT INTO participants
      (id, campaign_id, token_hash, display_name, count, first_tap_notified, created_at, updated_at)
      VALUES (?, ?, ?, ?, 0, 0, ?, ?)`),
    eventById: db.prepare('SELECT * FROM contribution_events WHERE event_id = ?'),
    insertEvent: db.prepare('INSERT INTO contribution_events (event_id, campaign_id, participant_id, delta, created_at) VALUES (?, ?, ?, ?, ?)'),
    updateParticipantCount: db.prepare('UPDATE participants SET count = ?, updated_at = ? WHERE id = ?'),
    updateParticipantName: db.prepare('UPDATE participants SET display_name = ? WHERE id = ?'),
    markFirstTapNotified: db.prepare('UPDATE participants SET first_tap_notified = 1 WHERE id = ?'),
    updateCampaignTotals: db.prepare('UPDATE campaigns SET total_count = ?, participant_count = ?, status = ?, completed_at = COALESCE(completed_at, ?) WHERE id = ?'),
    insertNotification: db.prepare(`INSERT OR IGNORE INTO notifications (id, campaign_id, type, title, body, created_at)
      VALUES (?, ?, ?, ?, ?, ?)`),
    notificationsByCampaign: db.prepare('SELECT * FROM notifications WHERE campaign_id = ? ORDER BY created_at DESC, id DESC LIMIT 100'),
    unreadCount: db.prepare('SELECT COUNT(*) AS n FROM notifications WHERE campaign_id = ? AND read_at IS NULL'),
    markAllRead: db.prepare('UPDATE notifications SET read_at = ? WHERE campaign_id = ? AND read_at IS NULL'),
    markOneRead: db.prepare('UPDATE notifications SET read_at = ? WHERE campaign_id = ? AND id = ? AND read_at IS NULL'),
    participantsByCampaign: db.prepare('SELECT * FROM participants WHERE campaign_id = ? ORDER BY created_at ASC, rowid ASC'),
    eventsForCampaign: db.prepare('SELECT * FROM contribution_events WHERE campaign_id = ? ORDER BY created_at DESC, event_id DESC LIMIT 400'),
    stats: db.prepare(`SELECT COUNT(*) AS campaigns,
        COALESCE(SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END), 0) AS completed,
        COALESCE(SUM(total_count), 0) AS totalDhikr,
        COALESCE(SUM(participant_count), 0) AS totalParticipations FROM campaigns`),
    completedCount: db.prepare(`SELECT COUNT(*) AS n FROM campaigns WHERE status = 'completed'`),
    featured: db.prepare(`SELECT * FROM campaigns WHERE status = 'active' ORDER BY created_at DESC LIMIT ?`),
  };

  const streams = new Map();

  function baseUrl(req) {
    if (publicBaseUrl) return publicBaseUrl;
    const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() || 'http';
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'localhost').split(',')[0].trim();
    return `${proto}://${host}`;
  }

  function publicCampaign(row, req) {
    const percent = Math.min(100, Math.floor((row.total_count * 100) / Math.max(1, row.target)));
    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      creatorName: row.creator_name,
      dedicationName: row.dedication_name,
      dedicationMessage: row.dedication_message,
      dhikr: {
        id: row.dhikr_id,
        title: row.dhikr_title,
        text: row.dhikr_text,
        meaning: row.dhikr_meaning,
        source: row.dhikr_source,
      },
      target: row.target,
      totalCount: row.total_count,
      remaining: Math.max(0, row.target - row.total_count),
      percent,
      participantCount: row.participant_count,
      status: row.status,
      notifyParticipation: row.notify_participation === 1,
      createdAt: row.created_at,
      completedAt: row.completed_at || null,
      shareUrl: `${baseUrl(req)}/c/${row.slug}`,
    };
  }

  function rateLimit(req, bucket, limit) {
    if (testMode) return;
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();
    const key = `${bucket}:${ip}`;
    const now = Date.now();
    let entry = rateBuckets.get(key);
    if (!entry || now - entry.start > RATE_WINDOW_MS) {
      entry = { start: now, count: 0 };
      rateBuckets.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > limit) throw new HttpError(429, 'محاولات كثيرة، يرجى المحاولة بعد قليل', 'rate_limited');
    if (rateBuckets.size > 5000) {
      for (const [k, v] of rateBuckets) if (now - v.start > RATE_WINDOW_MS) rateBuckets.delete(k);
    }
  }

  function readJsonBody(req, limit = 64 * 1024) {
    return new Promise((resolve, reject) => {
      const chunks = [];
      let size = 0;
      req.on('data', (chunk) => {
        size += chunk.length;
        if (size > limit) {
          reject(new HttpError(413, 'حجم الطلب كبير جداً', 'payload_too_large'));
          req.destroy();
          return;
        }
        chunks.push(chunk);
      });
      req.on('end', () => {
        if (!chunks.length) return resolve({});
        try {
          const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('object expected');
          resolve(parsed);
        } catch (_) {
          reject(new HttpError(400, 'صيغة الطلب غير صحيحة', 'invalid_json'));
        }
      });
      req.on('error', (err) => reject(err));
    });
  }

  function broadcast(slug, campaign) {
    const set = streams.get(slug);
    if (!set || !set.size) return;
    const payload = `event: update\ndata: ${JSON.stringify(campaign)}\n\n`;
    for (const res of set) {
      try { res.write(payload); } catch (_) { /* ignore disconnected client */ }
    }
  }

  function requireOwner(req, campaign) {
    const token = parseBearer(req);
    if (!token) throw new HttpError(401, 'رمز صلاحية المالك مطلوب', 'owner_required');
    const a = Buffer.from(sha256(token), 'hex');
    const b = Buffer.from(campaign.owner_token_hash, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      throw new HttpError(403, 'رمز صلاحية المالك غير صحيح', 'owner_forbidden');
    }
  }

  function requireParticipant(req, body, campaign) {
    const token = String(req.headers['x-participant-token'] || body.participantToken || '').trim();
    if (!token) throw new HttpError(401, 'رمز المشارك مطلوب', 'participant_required');
    const participantId = String(body.participantId || req.headers['x-participant-id'] || '').trim();
    let participant = participantId ? q.participantById.get(participantId) : null;
    if (!participant) {
      // Locate by scanning the campaign's participants only when the id was not supplied.
      if (!participantId) throw new HttpError(401, 'معرّف المشارك مطلوب', 'participant_required');
      throw new HttpError(401, 'المشارك غير موجود', 'participant_unknown');
    }
    if (participant.campaign_id !== campaign.id) throw new HttpError(403, 'المشارك لا ينتمي إلى هذه الحملة', 'participant_forbidden');
    const a = Buffer.from(sha256(token), 'hex');
    const b = Buffer.from(participant.token_hash, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      throw new HttpError(403, 'رمز المشارك غير صحيح', 'participant_forbidden');
    }
    return participant;
  }

  function participantLabel(participant, ordinal) {
    return participant.display_name || `مشارك #${ordinal}`;
  }

  function handleCreateCampaign(req, body) {
    const creatorName = cleanText(body.creatorName, 60);
    const dedicationName = cleanText(body.dedicationName, 80);
    const dedicationMessage = cleanText(body.dedicationMessage, 500, { multiline: true });
    const rawTitle = cleanText(body.title, 100);
    const dhikr = library.byId.get(String(body.dhikrId || ''));
    const target = Number(body.target);
    if (!creatorName) throw new HttpError(400, 'اسم منشئ الحملة مطلوب', 'creator_required');
    if (!dedicationName) throw new HttpError(400, 'اسم المُهدى إليه مطلوب', 'dedication_required');
    if (!dhikr) throw new HttpError(400, 'الذكر المختار غير موجود في المكتبة', 'dhikr_unknown');
    if (!Number.isInteger(target) || target < 1 || target > 10_000_000) {
      throw new HttpError(400, 'هدف الحملة يجب أن يكون رقماً صحيحاً بين ١ و١٠٬٠٠٠٬٠٠٠', 'invalid_target');
    }
    const title = rawTitle || `ذكرٌ لـ ${dedicationName}`;
    const notifyParticipation = body.notifyParticipation === false || body.notifyParticipation === 0 ? 0 : 1;
    const id = newId();
    const ownerToken = randomToken(32);
    let slug = makeSlug();
    for (let i = 0; i < 10 && q.campaignBySlugExists.get(slug); i++) slug = makeSlug();
    const now = Date.now();
    q.insertCampaign.run(
      id, slug, sha256(ownerToken), title, creatorName, dedicationName, dedicationMessage,
      dhikr.id, dhikr.title, dhikr.text, dhikr.meaning || '', dhikr.source || '',
      target, notifyParticipation, now,
    );
    const row = q.campaignById.get(id);
    return {
      campaign: publicCampaign(row, req),
      ownerToken,
      shareUrl: `${baseUrl(req)}/c/${slug}`,
    };
  }

  function handleJoin(req, campaign, body) {
    const displayName = cleanText(body.displayName, 40);
    const token = randomToken(32);
    const id = newId();
    const now = Date.now();
    q.insertParticipant.run(id, campaign.id, sha256(token), displayName, now, now);
    const participant = q.participantById.get(id);
    return {
      participant: { id: participant.id, token, displayName: participant.display_name, count: 0 },
      campaign: publicCampaign(q.campaignById.get(campaign.id), req),
    };
  }

  function createMilestoneNotification(campaign, milestone, now) {
    const title = campaign.title;
    const copies = {
      25: ['بلغت حملتك ٢٥٪', `اقتربت حملة «${title}» من ربع هدفها، بارك الله في المشاركين.`],
      50: ['بلغت حملتك ٥٠٪', `اجتمع نصف هدف حملة «${title}»، فبورك الساعون.`],
      75: ['بلغت حملتك ٧٥٪', `لم يبقَ الكثير لحملة «${title}»، أسأل الله أن يتمها على خير.`],
      100: ['بفضل الله، اكتملت حملة الذكر.', `اكتملت حملة «${title}» بإتمام ${campaign.target} تسبيحة. تقبّل الله من الجميع.`],
    };
    const [t, b] = copies[milestone];
    q.insertNotification.run(newId(), campaign.id, `milestone_${milestone}`, t, b, now);
  }

  function handleContributions(req, campaign, body) {
    const participant = requireParticipant(req, body, campaign);
    const events = Array.isArray(body.events) ? body.events : null;
    if (!events || events.length === 0) throw new HttpError(400, 'قائمة المساهمات مطلوبة', 'events_required');
    if (events.length > MAX_EVENTS_PER_BATCH) throw new HttpError(400, 'عدد المساهمات في الطلب كبير جداً', 'too_many_events');
    const normalized = [];
    const seenInBatch = new Set();
    let inBatchDuplicates = 0;
    for (const ev of events) {
      if (!ev || typeof ev !== 'object') throw new HttpError(400, 'عنصر مساهمة غير صحيح', 'invalid_event');
      const eventId = cleanText(ev.eventId, 80);
      const delta = Number(ev.delta);
      if (!eventId || !/^[A-Za-z0-9:_-]{8,80}$/.test(eventId)) throw new HttpError(400, 'معرّف المساهمة غير صحيح', 'invalid_event_id');
      if (!Number.isInteger(delta) || delta < 1 || delta > MAX_DELTA_PER_EVENT) throw new HttpError(400, 'قيمة التسبيحة غير صحيحة', 'invalid_delta');
      if (seenInBatch.has(eventId)) { inBatchDuplicates += 1; continue; }
      seenInBatch.add(eventId);
      normalized.push({ eventId, delta });
    }

    let accepted = 0;
    let duplicates = 0;
    let completedNow = false;
    let changed = false;
    const now = Date.now();

    db.exec('BEGIN IMMEDIATE');
    try {
      // Re-read inside the transaction so concurrent batches cannot overwrite totals.
      const currentCampaign = q.campaignById.get(campaign.id);
      const currentParticipant = q.participantById.get(participant.id);
      let total = currentCampaign.total_count;
      let participantTotal = currentParticipant.count;
      let participantCount = currentCampaign.participant_count;
      let status = currentCampaign.status;
      let completedAt = currentCampaign.completed_at;
      const prevTotal = total;
      const newEvents = normalized.filter((ev) => !q.eventById.get(ev.eventId));
      duplicates = normalized.length - newEvents.length + inBatchDuplicates;

      if (newEvents.length) {
        for (const ev of newEvents) {
          q.insertEvent.run(ev.eventId, currentCampaign.id, currentParticipant.id, ev.delta, now);
          total += ev.delta;
          participantTotal += ev.delta;
        }
        accepted = newEvents.length;
        if (currentParticipant.count === 0) participantCount += 1;
        q.updateParticipantCount.run(participantTotal, now, currentParticipant.id);
        if (status !== 'completed' && total >= currentCampaign.target) {
          status = 'completed';
          completedAt = now;
          completedNow = true;
        }
        q.updateCampaignTotals.run(total, participantCount, status, completedAt, currentCampaign.id);
        changed = true;

        if (currentCampaign.notify_participation === 1 && currentParticipant.first_tap_notified === 0) {
          const allParticipants = q.participantsByCampaign.all(currentCampaign.id);
          const ordinal = Math.max(1, allParticipants.findIndex((p) => p.id === currentParticipant.id) + 1);
          const label = participantLabel(currentParticipant, ordinal);
          q.insertNotification.run(
            newId(), currentCampaign.id, 'participation',
            'مشاركة جديدة في حملتك',
            `${label} شارك في حملة «${currentCampaign.title}».`,
            now,
          );
          q.markFirstTapNotified.run(currentParticipant.id);
        }

        for (const milestone of MILESTONES) {
          if (prevTotal * 100 < milestone * currentCampaign.target && total * 100 >= milestone * currentCampaign.target) {
            createMilestoneNotification(currentCampaign, milestone, now);
          }
        }
      }
      db.exec('COMMIT');

      const fresh = q.campaignById.get(currentCampaign.id);
      const freshParticipant = q.participantById.get(currentParticipant.id);
      const payload = publicCampaign(fresh, req);
      if (changed) broadcast(fresh.slug, payload);
      return {
        accepted,
        duplicates,
        completedNow,
        participant: {
          id: freshParticipant.id,
          displayName: freshParticipant.display_name,
          count: freshParticipant.count,
        },
        campaign: payload,
      };
    } catch (err) {
      try { db.exec('ROLLBACK'); } catch (_) { /* ignore */ }
      throw err;
    }
  }

  function handleDashboard(req, campaign) {
    requireOwner(req, campaign);
    const fresh = q.campaignById.get(campaign.id);
    const participants = q.participantsByCampaign.all(campaign.id);
    const labelById = new Map();
    const contributing = [];
    participants.forEach((p, i) => {
      const label = participantLabel(p, i + 1);
      labelById.set(p.id, label);
      if (p.count > 0) contributing.push({ ...p, label });
    });
    const sorted = contributing.sort((a, b) => b.count - a.count || a.created_at - b.created_at);
    const totalForShare = Math.max(1, fresh.total_count);
    const participantsOut = sorted.slice(0, 200).map((p) => ({
      id: p.id,
      label: p.label,
      count: p.count,
      sharePercent: Math.round((p.count * 1000) / totalForShare) / 10,
      joinedAt: p.created_at,
      lastActiveAt: p.updated_at,
    }));

    const events = q.eventsForCampaign.all(campaign.id);
    const groups = [];
    for (const ev of events) {
      if (ev.participant_id === undefined) continue;
      const last = groups[groups.length - 1];
      if (last && last.participantId === ev.participant_id && Math.abs(last.at - ev.created_at) <= 120_000) {
        last.count += ev.delta;
        last.at = Math.max(last.at, ev.created_at);
      } else {
        if (groups.length >= 30) break;
        groups.push({ participantId: ev.participant_id, label: labelById.get(ev.participant_id) || 'مشارك', count: ev.delta, at: ev.created_at });
      }
    }

    const publicData = publicCampaign(fresh, req);
    return {
      campaign: publicData,
      stats: {
        totalParticipants: fresh.participant_count,
        totalCount: fresh.total_count,
        target: fresh.target,
        remaining: publicData.remaining,
        percent: publicData.percent,
        status: fresh.status,
        completedAt: fresh.completed_at || null,
      },
      participants: participantsOut,
      activity: groups,
    };
  }

  async function routeApi(req, res, url) {
    const method = req.method || 'GET';
    const pathname = url.pathname;
    const seg = pathname.split('/').filter(Boolean); // ['api', ...]

    if (method === 'GET' && pathname === '/api/health') {
      return json(res, 200, { ok: true, app: 'noor-al-huda', time: Date.now() });
    }
    if (method === 'GET' && pathname === '/api/library') {
      return json(res, 200, { entries: library.rows });
    }
    if (method === 'GET' && pathname === '/api/stats') {
      const s = q.stats.get();
      const completed = q.completedCount.get().n;
      return json(res, 200, {
        campaigns: s.campaigns,
        completedCampaigns: completed,
        totalDhikr: s.totalDhikr,
        totalParticipations: s.totalParticipations,
        serverTime: Date.now(),
      });
    }
    if (method === 'GET' && pathname === '/api/featured') {
      const limit = Math.min(12, Math.max(1, Number(url.searchParams.get('limit')) || 6));
      const rows = q.featured.all(limit);
      return json(res, 200, { campaigns: rows.map((r) => publicCampaign(r, req)) });
    }
    if (method === 'POST' && pathname === '/api/campaigns') {
      rateLimit(req, 'create', 20);
      const body = await readJsonBody(req);
      const created = handleCreateCampaign(req, body);
      return json(res, 201, created);
    }

    if (seg[0] === 'api' && seg[1] === 'campaigns' && seg.length >= 3) {
      const slug = decodeURIComponent(seg[2]);
      const campaign = q.campaignBySlug.get(slug);
      if (!campaign) throw new HttpError(404, 'الحملة غير موجودة', 'campaign_not_found');

      if (method === 'GET' && seg.length === 3) {
        return json(res, 200, { campaign: publicCampaign(campaign, req), serverTime: Date.now() });
      }
      if (method === 'POST' && seg.length === 4 && seg[3] === 'participants') {
        rateLimit(req, 'join', 60);
        const body = await readJsonBody(req);
        return json(res, 201, handleJoin(req, campaign, body));
      }
      if (method === 'POST' && seg.length === 4 && seg[3] === 'contributions') {
        rateLimit(req, 'contribute', 600);
        const body = await readJsonBody(req);
        return json(res, 200, handleContributions(req, campaign, body));
      }
      if (method === 'GET' && seg.length === 4 && seg[3] === 'dashboard') {
        return json(res, 200, handleDashboard(req, campaign));
      }
      if (method === 'GET' && seg.length === 4 && seg[3] === 'notifications') {
        requireOwner(req, campaign);
        const rows = q.notificationsByCampaign.all(campaign.id).map((n) => ({
          id: n.id,
          type: n.type,
          title: n.title,
          body: n.body,
          createdAt: n.created_at,
          read: n.read_at != null,
          campaignId: campaign.id,
          campaignTitle: campaign.title,
        }));
        return json(res, 200, { notifications: rows, unreadCount: q.unreadCount.get(campaign.id).n });
      }
      if (method === 'POST' && seg.length === 5 && seg[3] === 'notifications' && seg[4] === 'read') {
        requireOwner(req, campaign);
        const body = await readJsonBody(req);
        const now = Date.now();
        if (body.all === true) q.markAllRead.run(now, campaign.id);
        else if (Array.isArray(body.ids)) {
          for (const id of body.ids.slice(0, 200)) q.markOneRead.run(now, campaign.id, String(id));
        } else throw new HttpError(400, 'حدد التنبيهات المطلوب قراءتها', 'ids_required');
        return json(res, 200, { unreadCount: q.unreadCount.get(campaign.id).n });
      }
      if (method === 'GET' && seg.length === 4 && seg[3] === 'stream') {
        res.writeHead(200, {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive',
          'X-Accel-Buffering': 'no',
          'Access-Control-Allow-Origin': '*',
        });
        const payload = publicCampaign(campaign, req);
        res.write(`event: state\ndata: ${JSON.stringify(payload)}\n\n`);
        let set = streams.get(slug);
        if (!set) { set = new Set(); streams.set(slug, set); }
        set.add(res);
        const heartbeat = setInterval(() => {
          try { res.write(`: ping ${Date.now()}\n\n`); } catch (_) { /* ignore */ }
        }, 15_000);
        const cleanup = () => {
          clearInterval(heartbeat);
          set.delete(res);
          if (!set.size) streams.delete(slug);
        };
        req.on('close', cleanup);
        req.on('error', cleanup);
        return;
      }
    }
    throw new HttpError(404, 'المسار غير موجود', 'not_found');
  }

  async function routeWeb(req, res, url) {
    const method = req.method || 'GET';
    if (method !== 'GET' && method !== 'HEAD') throw new HttpError(404, 'الصفحة غير موجودة', 'not_found');
    const pathname = url.pathname;
    const base = baseUrl(req);
    const apkPath = path.join(rootDir, 'public', 'noor-alhuda.apk');

    if (pathname === '/healthz') {
      return json(res, 200, { ok: true });
    }
    if (pathname === '/') {
      const stats = q.stats.get();
      const featured = q.featured.all(6).map((r) => publicCampaign(r, req));
      const html = web.renderLanding({ baseUrl: base, stats: { ...stats, completedCampaigns: q.completedCount.get().n }, featured, hasApk: fs.existsSync(apkPath) });
      return sendHtml(res, 200, html);
    }
    if (pathname === '/privacy') {
      return sendHtml(res, 200, web.renderPrivacy({ baseUrl: base }));
    }
    if (pathname === '/og-cover.png' || pathname === '/favicon.svg' || pathname === '/favicon.ico') {
      const file = pathname === '/og-cover.png' ? 'og-cover.png' : 'favicon.svg';
      const full = path.join(rootDir, 'public', file);
      if (!fs.existsSync(full)) throw new HttpError(404, 'الملف غير موجود', 'not_found');
      const type = file.endsWith('.png') ? 'image/png' : 'image/svg+xml';
      const data = fs.readFileSync(full);
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'public, max-age=3600' });
      return res.end(data);
    }
    if (pathname === '/download/noor-alhuda.apk') {
      if (!fs.existsSync(apkPath)) throw new HttpError(404, 'ملف التطبيق غير متوفر بعد', 'apk_missing');
      const stat = fs.statSync(apkPath);
      res.writeHead(200, {
        'Content-Type': 'application/vnd.android.package-archive',
        'Content-Length': stat.size,
        'Content-Disposition': 'attachment; filename="noor-al-huda.apk"',
      });
      return fs.createReadStream(apkPath).pipe(res);
    }
    if (pathname === '/.well-known/assetlinks.json') {
      const file = path.join(rootDir, 'public', 'assetlinks.json');
      if (!fs.existsSync(file)) throw new HttpError(404, 'الملف غير موجود', 'not_found');
      return json(res, 200, JSON.parse(fs.readFileSync(file, 'utf8')));
    }
    const match = /^\/c\/([A-Za-z0-9]{6,20})\/?$/.exec(pathname);
    if (match) {
      const slug = match[1];
      const campaign = q.campaignBySlug.get(slug);
      if (!campaign) return sendHtml(res, 404, web.renderNotFound({ baseUrl: base }));
      const data = publicCampaign(campaign, req);
      const html = web.renderCampaign({ campaign: data, baseUrl: base, hasApk: fs.existsSync(apkPath) });
      return sendHtml(res, 200, html);
    }
    const appMatch = /^\/c\/([A-Za-z0-9]{6,20})\/app\/?$/.exec(pathname);
    if (appMatch) {
      res.writeHead(302, { Location: `nooralhuda://campaign/${appMatch[1]}` });
      return res.end();
    }
    throw new HttpError(404, 'الصفحة غير موجودة', 'not_found');
  }

  function sendHtml(res, status, html) {
    res.writeHead(status, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'SAMEORIGIN',
    });
    res.end(html);
  }

  function json(res, status, data) {
    const body = JSON.stringify(data);
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(body),
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(body);
  }

  async function handle(req, res) {
    const url = new URL(req.url || '/', 'http://internal.local');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Owner-Token, X-Participant-Token, X-Participant-Id');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    if ((req.method || 'GET') === 'OPTIONS') {
      res.writeHead(204);
      return res.end();
    }
    try {
      if (url.pathname.startsWith('/api/')) {
        await routeApi(req, res, url);
      } else {
        await routeWeb(req, res, url);
      }
    } catch (err) {
      if (res.headersSent) {
        try { res.end(); } catch (_) { /* ignore */ }
        return;
      }
      if (err instanceof HttpError) {
        if (url.pathname.startsWith('/api/')) json(res, err.status, { error: err.message, code: err.code });
        else sendHtml(res, err.status, web.renderError({ status: err.status, message: err.message, baseUrl: baseUrl(req) }));
      } else {
        console.error('[noor] unexpected error:', err);
        if (url.pathname.startsWith('/api/')) json(res, 500, { error: 'حدث خطأ في الخادم', code: 'internal_error' });
        else sendHtml(res, 500, web.renderError({ status: 500, message: 'حدث خطأ في الخادم', baseUrl: baseUrl(req) }));
      }
    }
  }

  const server = http.createServer((req, res) => { handle(req, res); });

  function close() {
    for (const set of streams.values()) {
      for (const res of set) { try { res.end(); } catch (_) { /* ignore */ } }
    }
    streams.clear();
    return new Promise((resolve) => {
      server.close(() => {
        try { db.close(); } catch (_) { /* ignore */ }
        resolve();
      });
    });
  }

  return { server, db, close, library, publicCampaign, q };
}

if (require.main === module) {
  const app = createApp();
  const port = Number(process.env.PORT) || 8787;
  app.server.listen(port, '0.0.0.0', () => {
    console.log(`[noor] server listening on http://0.0.0.0:${port}`);
  });
  const shutdown = () => { app.close().then(() => process.exit(0)); };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

module.exports = { createApp, HttpError, sha256, cleanText };
