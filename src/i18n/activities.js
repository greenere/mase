import { isChinese, tr } from './locale.js';

// Format changing values produced by the interactive exhibits. Literal labels
// and descriptions share the same lookup as the rest of the museum.
export function activityText(key) {
  if (!isChinese()) return key;
  const label = tr(key);
  if (label !== key) return label;
  let m;
  if ((m = /^Stage (\d+) of (\d+)$/.exec(key))) return '第 ' + m[1] + ' 步，共 ' + m[2] + ' 步';
  if ((m = /^Pipe to (\w+)$/.exec(key))) return '传给 ' + m[1];
  if ((m = /^(\d+) columns$/.exec(key))) return m[1] + ' 列';
  if ((m = /^(\d+) tokens?$/.exec(key))) return m[1] + ' 个词元';
  if ((m = /^(\d+) min$/.exec(key))) return m[1] + ' 分钟';
  if ((m = /^Threshold (\d+) · Crate (\d+) is cooling unnecessarily\.$/.exec(key))) {
    return '阈值 ' + m[1] + ' · 第 ' + m[2] + ' 号箱子不需要冷藏。';
  }
  if ((m = /^Passed\. Both versions return (.+)\. Try another list\.$/.exec(key))) {
    return '通过。两个版本都返回 ' + m[1] + '。再换一组数试试。';
  }
  if (key.endsWith('Interviewer: "Great. Now can you make it scale to a billion users?"')) {
    return key.slice(0, key.lastIndexOf('Interviewer:')) + '面试官说：“很好。现在能让它支持十亿用户吗？”';
  }
  if ((m = /^Allowed per year · ([\d.]+) (seconds|minutes)\. (?:Promise broken|([\d.]+)% of your budget remains)\.$/.exec(key))) {
    return '全年可停机 ' + m[1] + (m[2] === 'seconds' ? ' 秒。' : ' 分钟。') +
      (m[3] ? '还剩 ' + m[3] + '% 的额度。' : '已超出承诺的时限。');
  }
  if ((m = /^(.+?) (moved to|to) (In progress|Review|Done)\.?$/.exec(key))) {
    return m[2] === 'to' ? '将“' + tr(m[1]) + '”移至“' + tr(m[3]) + '”' :
      '“' + tr(m[1]) + '”已移至“' + tr(m[3]) + '”。';
  }
  if ((m = /^(.+) done$/.exec(key))) return tr(m[1]) + '已完成';
  if ((m = /^Night shift\s+\/\s+(\d+ \/ \d+) stamps$/.exec(key))) return '夜班   /   ' + m[1] + ' 枚印章';
  if ((m = /^(.+)  (Relay|Orchard|Clock) stamp earned\.$/.exec(key))) {
    return activityText(m[1]) + '  获得“' + tr(m[2]) + '”印章。';
  }
  if ((m = /^(\d+ \/ 4) sap\. (.+)$/.exec(key))) return '树液 ' + m[1] + '。' + activityText(m[2]);
  if ((m = /^Still needed · (.+)$/.exec(key))) return '仍缺少 · ' + m[1].split(', ').map(tr).join('、');
  if ((m = /^(Ship|Berth)(\s+\/.+)$/.exec(key))) return (m[1] === 'Ship' ? '船' : '泊位') + m[2];
  if (key.startsWith('Pilot 12 ')) return key.replace('Pilot', '领航员').replace('Ship', '船').replace('Berth', '泊位');
  return key;
}
