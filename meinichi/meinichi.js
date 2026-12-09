// 命日からの日付計算ツール
// 数え方:
//   月命日   = 命日と同じ日付の毎月 (その日がない月は末日を目安とする)
//   四十九日 = 命日を1日目として49日目 (命日 + 48日)
//   百か日   = 命日を1日目として100日目 (命日 + 99日)
//   一周忌   = 命日から1年後の祥月命日
//   三回忌   = 命日から2年後, 七回忌 = 命日から6年後 (回忌の数字 - 1 年後)
//   2月29日が命日の場合、うるう年でない年の祥月命日は2月28日を目安とする
// 表示する日付はすべて「目安」。

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

function fmtDate(d) {
  return d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日（" + WEEKDAYS[d.getDay()] + "）";
}

function addDays(d, n) {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  r.setDate(r.getDate() + n);
  return r;
}

// n か月後の同じ日付。存在しない場合はその月の末日。
function addMonthsClamped(d, n) {
  const total = (d.getFullYear() * 12 + d.getMonth()) + n;
  const y = Math.floor(total / 12);
  const m = total % 12;
  const lastDay = new Date(y, m + 1, 0).getDate();
  return new Date(y, m, Math.min(d.getDate(), lastDay));
}

// n 年後の同じ日付。存在しない場合 (2/29) は末日 (2/28)。
function addYearsClamped(d, n) {
  return addMonthsClamped(d, n * 12);
}

function calculate() {
  const val = document.getElementById("death-date").value;
  const error = document.getElementById("error");
  const result = document.getElementById("result");
  error.hidden = true;
  result.hidden = true;
  if (!val) {
    error.textContent = "命日を入れてください。";
    error.hidden = false;
    return;
  }
  const death = new Date(val + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 経過日数 (命日を1日目として今日が何日目か)
  const elapsedDays = Math.round((today - death) / 86400000);
  const elapsedEl = document.getElementById("elapsed");
  if (elapsedDays >= 0) {
    elapsedEl.textContent = "命日 " + fmtDate(death) + " から、今日で " + (elapsedDays + 1) + " 日目です。";
  } else {
    elapsedEl.textContent = "命日 " + fmtDate(death) + " は、今日より後の日付です。";
  }

  const milestones = [
    ["四十九日", addDays(death, 48), "命日を1日目として49日目"],
    ["百か日", addDays(death, 99), "命日を1日目として100日目"],
    ["一周忌", addYearsClamped(death, 1), "命日から1年後の祥月命日"],
    ["三回忌", addYearsClamped(death, 2), "命日から2年後の祥月命日"],
    ["七回忌", addYearsClamped(death, 6), "命日から6年後の祥月命日"]
  ];
  document.getElementById("milestone-body").innerHTML =
    milestones.map(([name, d, how]) =>
      "<tr><td>" + name + "</td><td>" + fmtDate(d) + "</td><td>" + how + "</td></tr>").join("");

  // 月命日: 今日以降の12回分 (命日の翌月から数え、過ぎた分は飛ばす)
  const rows = [];
  let n = 1;
  while (rows.length < 12 && n <= 600) {
    const d = addMonthsClamped(death, n);
    if (d >= today) rows.push([n, d]);
    n++;
  }
  document.getElementById("monthly-body").innerHTML =
    rows.map(([count, d]) =>
      "<tr><td>" + count + "回目</td><td>" + fmtDate(d) + "</td></tr>").join("");

  result.hidden = false;
}

document.getElementById("calc-btn").addEventListener("click", calculate);
