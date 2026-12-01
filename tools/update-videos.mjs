// 유튜브 채널의 최근 영상 목록을 videos.json 으로 저장합니다.
// 사용법: node tools/update-videos.mjs   (홈페이지가 자동으로 못 가져올 때를 위한 예비 목록)
import { readFileSync, writeFileSync } from "node:fs";
const src = readFileSync(new URL("../content.js", import.meta.url), "utf8");
const id = (src.match(/youtubeChannelId:\s*"([^"]+)"/) || [])[1];
if (!id) throw new Error("content.js 에 youtubeChannelId 가 없습니다");
const xml = await (await fetch("https://www.youtube.com/feeds/videos.xml?channel_id=" + id)).text();
const dec = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const videos = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
  id: e.match(/<yt:videoId>([^<]+)/)[1],
  title: dec(e.match(/<title>([^<]+)/)[1]).normalize("NFC"),
  date: e.match(/<published>([^<]+)/)[1].slice(0, 10)
}));
writeFileSync(new URL("../videos.json", import.meta.url), JSON.stringify({ updated: new Date().toISOString().slice(0, 10), videos }, null, 1) + "\n");
console.log(videos.length + "개 영상 저장");
