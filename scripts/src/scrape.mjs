import { chromium } from '/Users/tang/.agents/skills/popo-doc-read/scripts/node_modules/playwright/index.mjs';
import { execSync } from 'child_process';
import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';

const args = process.argv.slice(2);
const eventsIdx = args.indexOf('--events');
const outputIdx = args.indexOf('--output');
const dateIdx = args.indexOf('--date');

if (eventsIdx === -1 || outputIdx === -1) {
  console.error('Usage: node scrape.mjs --events \'[...]\' --output /path --date "6月26日"');
  process.exit(1);
}

const events = JSON.parse(args[eventsIdx + 1]);
const outputDir = args[outputIdx + 1];
const dateLabel = dateIdx !== -1 ? args[dateIdx + 1] : '';
const rootDir = join(outputDir, `${dateLabel}翻牌素材`);

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function curlJson(url) {
  const cmd = `curl -s "${url}" -H "User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36" -H "Referer: https://music.163.com/"`;
  const result = execSync(cmd, { encoding: 'utf8' });
  return JSON.parse(result);
}

function downloadFile(url, dest) {
  const cmd = `curl -so "${dest}" "${url}" -H "Referer: https://music.163.com/"`;
  execSync(cmd);
}

async function fetchEventImages(eventId, uid) {
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
  });

  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
    viewport: { width: 375, height: 812 },
    isMobile: true,
  });

  const page = await context.newPage();
  const url = `https://y.music.163.com/m/event?id=${eventId}&uid=${uid}`;

  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(3000);

    const imgs = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('img'))
        .map(i => i.src)
        .filter(s =>
          s.includes('126.net') &&
          !s.includes('emoji') &&
          !s.includes('default') &&
          !s.includes('wonDlsKUwrLClGjCm8Kx/28469918905') &&
          !s.includes('wonDlsKUwrLClGjCm8Kx/56628534812') &&
          !s.includes('wo3DlcOGw6DClTvDisK1') &&
          !s.includes('fS_DqwwJw4TCsEM') &&
          s.includes('thumbnail=750x0')
        );
    });

    await browser.close();
    return imgs.map(u => u.replace(/\?.*$/, ''));
  } catch (e) {
    await browser.close();
    console.error(`  Error fetching images for event ${eventId}: ${e.message}`);
    return [];
  }
}

async function main() {
  mkdirSync(rootDir, { recursive: true });

  const results = [];

  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    const { id, uid, resourceId } = ev;
    console.log(`\n[${i + 1}/${events.length}] Processing event ${id}...`);

    console.log('  Fetching username...');
    const userDetail = curlJson(`https://music.163.com/api/v1/user/detail/${uid}`);
    const username = userDetail?.profile?.nickname || `uid_${uid}`;
    console.log(`  Username: ${username}`);

    console.log('  Fetching song info...');
    const songDetail = curlJson(`https://music.163.com/api/song/detail/?id=${resourceId}&ids=%5B${resourceId}%5D`);
    const song = songDetail?.songs?.[0];
    const songName = song?.name || 'Unknown';
    const artists = song?.artists?.map(a => a.name).join('/') || 'Unknown';
    const albumCoverUrl = song?.album?.picUrl || '';
    const albumName = song?.album?.name || '';
    console.log(`  Song: ${songName} - ${artists}`);

    if (i > 0) {
      console.log('  Waiting 8s to avoid rate limit...');
      await sleep(8000);
    }
    console.log('  Fetching event images...');
    const images = await fetchEventImages(id, uid);
    console.log(`  Found ${images.length} image(s)`);

    const safeArtists = artists.replace(/\//g, ':');
    const folderName = `${i + 1}_${username}`;
    const folder = join(rootDir, folderName);
    mkdirSync(folder, { recursive: true });

    if (images.length > 0) {
      downloadFile(images[0], join(folder, '首图.jpg'));
      console.log('  Downloaded 首图.jpg');
    }
    if (images.length > 1) {
      downloadFile(images[1], join(folder, '第二图.jpg'));
      console.log('  Downloaded 第二图.jpg');
    }
    for (let j = 2; j < images.length; j++) {
      downloadFile(images[j], join(folder, `第${j + 1}图.jpg`));
    }

    if (albumCoverUrl) {
      const coverFilename = `${songName}-${safeArtists}.jpg`;
      downloadFile(albumCoverUrl, join(folder, coverFilename));
      console.log(`  Downloaded ${coverFilename}`);
    }

    results.push({
      index: i + 1,
      username,
      uid,
      eventId: id,
      resourceId,
      songName,
      artists,
      albumName,
      albumCoverUrl,
      firstImage: images[0] || '',
      imageCount: images.length,
    });
  }

  let md = `# ${dateLabel}翻牌候选笔记汇总\n\n`;
  for (const r of results) {
    md += `## ${r.index}. ${r.username}\n\n`;
    md += `| 项目 | 内容 |\n|------|------|\n`;
    md += `| 用户名 | ${r.username} |\n`;
    md += `| UID | ${r.uid} |\n`;
    md += `| 动态ID | ${r.eventId} |\n`;
    md += `| 动态链接 | https://music.163.com/#/event?id=${r.eventId}&uid=${r.uid} |\n`;
    md += `| 歌名 | ${r.songName} |\n`;
    md += `| 歌手 | ${r.artists} |\n`;
    md += `| 专辑 | ${r.albumName} |\n`;
    md += `| 首图(高清) | ${r.firstImage} |\n`;
    md += `| 专辑封面 | ${r.albumCoverUrl} |\n`;
    md += `\n---\n\n`;
  }

  writeFileSync(join(rootDir, '汇总.md'), md, 'utf8');
  console.log(`\nDone! Output: ${rootDir}`);
  console.log(`   ${results.length} notes processed, summary saved to 汇总.md`);
}

main().catch(e => { console.error(e); process.exit(1); });
