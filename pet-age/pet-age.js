// 犬・猫の年齢換算ツール
// 換算表は出典の公表表の値をそのままデータ化したもの。
// 出典1: 環境省パンフレット「捨てず 増やさず 飼うなら一生」
//        「人間の年齢に換算した犬・猫の年齢の目安」
//        小・中型犬,猫: 1歳=15, 2歳=24, 以後+4/年 (17歳=84まで)
//        大型犬:       1歳=12, 以後+7/年 (17歳=124まで)
// 出典2: 獣医師広報板「犬・猫と人間の年齢換算表」(平成21年版)
//        小・中型犬,猫: 1か月=1, 2か月=3, 3か月=5, 6か月=9, 9か月=13,
//                      1年=17, 1年半=20, 2年=23, 以後おおむね+4〜5/年 (20年=96まで)
//        大型犬:       1年=12, 2年=19, 3年=26, 4年=33, 5年=40, 6年=48,
//                      7年=54, 8年=60, 9年=68, 10年=76, 11年=81, 12年=86, 13年=92
// 表の点と点の間は、月の数で線形に案分し、四捨五入して表示する。
// 表の範囲外は換算しない。

const TABLES = {
  moe: {
    label: "環境省の表",
    // [ペットの月齢, 人間の年齢]
    small: [[12,15],[24,24],[36,28],[48,32],[60,36],[72,40],[84,44],[96,48],
            [108,52],[120,56],[132,60],[144,64],[156,68],[168,72],[180,76],
            [192,80],[204,84]],
    large: [[12,12],[24,19],[36,26],[48,33],[60,40],[72,47],[84,54],[96,61],
            [108,68],[120,75],[132,82],[144,89],[156,96],[168,103],[180,110],
            [192,117],[204,124]]
  },
  vets: {
    label: "獣医師広報板の表",
    small: [[1,1],[2,3],[3,5],[6,9],[9,13],[12,17],[18,20],[24,23],[36,28],
            [48,32],[60,36],[72,40],[84,44],[96,48],[108,52],[120,56],
            [132,60],[144,64],[156,68],[168,72],[180,76],[192,80],[204,84],
            [216,88],[228,92],[240,96]],
    large: [[12,12],[24,19],[36,26],[48,33],[60,40],[72,48],[84,54],[96,60],
            [108,68],[120,76],[132,81],[144,86],[156,92]]
  }
};

// 表データから人間の年齢を出す。範囲外は null。
function convert(points, months) {
  if (months < points[0][0] || months > points[points.length - 1][0]) return null;
  for (let i = 0; i < points.length; i++) {
    if (months === points[i][0]) return points[i][1];
    if (months < points[i][0]) {
      const [m0, h0] = points[i - 1];
      const [m1, h1] = points[i];
      return Math.round(h0 + (h1 - h0) * (months - m0) / (m1 - m0));
    }
  }
  return null;
}

// 2つの日付の間の満月数と残り日数
function ageParts(birth, ref) {
  let months = (ref.getFullYear() - birth.getFullYear()) * 12 + (ref.getMonth() - birth.getMonth());
  let anchor = new Date(birth.getFullYear(), birth.getMonth() + months, birth.getDate());
  if (anchor > ref) {
    months -= 1;
    anchor = new Date(birth.getFullYear(), birth.getMonth() + months, birth.getDate());
  }
  const days = Math.round((ref - anchor) / 86400000);
  return { months, days };
}

function fmtMonths(totalMonths) {
  const y = Math.floor(totalMonths / 12);
  const m = totalMonths % 12;
  if (y === 0) return m + "か月";
  if (m === 0) return y + "歳";
  return y + "歳" + m + "か月";
}

function rangeNote(table, kind) {
  const pts = table[kind];
  const lo = pts[0][0], hi = pts[pts.length - 1][0];
  const f = (mm) => mm < 12 ? mm + "か月" : (mm / 12) + "歳";
  return "この表の範囲（" + f(lo) + "〜" + f(hi) + "）の外のため、換算できません。";
}

function calculate() {
  const type = document.getElementById("pet-type").value;
  const birthVal = document.getElementById("birth-date").value;
  const refVal = document.getElementById("ref-date").value;
  const error = document.getElementById("error");
  const result = document.getElementById("result");
  error.hidden = true;
  result.hidden = true;
  if (!birthVal || !refVal) {
    error.textContent = "誕生日と基準日を入れてください。";
    error.hidden = false;
    return;
  }
  const birth = new Date(birthVal + "T00:00:00");
  const ref = new Date(refVal + "T00:00:00");
  if (ref < birth) {
    error.textContent = "基準日が誕生日より前になっています。";
    error.hidden = false;
    return;
  }
  const kind = type === "large" ? "large" : "small"; // 猫は両表とも小型犬・中型犬と同列
  const { months, days } = ageParts(birth, ref);
  document.getElementById("pet-age-num").textContent = fmtMonths(months);
  document.getElementById("pet-age-unit").textContent = "";
  document.getElementById("pet-age-detail").textContent =
    "誕生日 " + birthVal.replace(/-/g, "/") + " → 基準日 " + refVal.replace(/-/g, "/") +
    "（満" + fmtMonths(months) + (days > 0 ? "と" + days + "日" : "") + "）";
  const moe = convert(TABLES.moe[kind], months);
  const vets = convert(TABLES.vets[kind], months);
  document.getElementById("moe-value").textContent = moe === null ? "—" : "約" + moe + "歳";
  document.getElementById("moe-sub").textContent = moe === null ? rangeNote(TABLES.moe, kind) : "人間の年齢に換算した目安です。";
  document.getElementById("vets-value").textContent = vets === null ? "—" : "約" + vets + "歳";
  document.getElementById("vets-sub").textContent = vets === null ? rangeNote(TABLES.vets, kind) : "人間の年齢に換算した目安です。";
  result.hidden = false;
}

function renderTables() {
  const moeTable = document.getElementById("moe-table");
  let html = "<thead><tr><th>犬・猫の年齢</th><th>大型犬</th><th>小型犬・中型犬、猫</th></tr></thead><tbody>";
  for (let i = 0; i < TABLES.moe.small.length; i++) {
    const age = TABLES.moe.small[i][0] / 12;
    html += "<tr><td>" + age + "歳</td><td>" + TABLES.moe.large[i][1] + "歳</td><td>" + TABLES.moe.small[i][1] + "歳</td></tr>";
  }
  moeTable.innerHTML = html + "</tbody>";

  const vetsTable = document.getElementById("vets-table");
  const fmtAge = (mm) => {
    if (mm < 12) return mm + "か月";
    if (mm === 18) return "1年半";
    return (mm / 12) + "年";
  };
  // 人間の年齢を軸に、両系列を1つの表に並べる
  const rows = new Map();
  for (const [mm, h] of TABLES.vets.small) {
    if (!rows.has(h)) rows.set(h, {});
    rows.get(h).small = mm;
  }
  for (const [mm, h] of TABLES.vets.large) {
    if (!rows.has(h)) rows.set(h, {});
    rows.get(h).large = mm;
  }
  let vhtml = "<thead><tr><th>小型犬・中型犬、猫</th><th>大型犬</th><th>人間の年齢</th></tr></thead><tbody>";
  for (const h of [...rows.keys()].sort((a, b) => a - b)) {
    const r = rows.get(h);
    vhtml += "<tr><td>" + (r.small !== undefined ? fmtAge(r.small) : "") + "</td><td>" +
             (r.large !== undefined ? fmtAge(r.large) : "") + "</td><td>" + h + "歳</td></tr>";
  }
  vetsTable.innerHTML = vhtml + "</tbody>";
}

document.getElementById("calc-btn").addEventListener("click", calculate);
document.getElementById("ref-date").value = new Date().toLocaleDateString("sv-SE");
renderTables();
