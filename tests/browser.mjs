import { createRequire } from "node:module";
import assert from "node:assert/strict";
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium
  .launch({ headless: true, channel: "chrome" })
  .catch(() => chromium.launch({ headless: true, channel: "msedge" }))
  .catch(() => chromium.launch({ headless: true, executablePath: process.env.PW_HEADLESS }));
const base = "http://localhost:3107";
const errors = [];
async function page(width = 375) {
  const ctx = await browser.newContext({
    viewport: { width, height: 812 },
    hasTouch: true,
    isMobile: true,
  });
  const p = await ctx.newPage();
  p.on("pageerror", (err) => errors.push(err.message));
  p.setDefaultTimeout(12000);
  return p;
}
async function fit(p) {
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
}
const click = (p, name) => p.getByRole("button", { name, exact: true }).click();
const body = (p) => p.locator("body").innerText();
const wait = (p, text, timeout = 12000) =>
  p.getByText(text, { exact: true }).first().waitFor({ timeout });
try {
  const [a, b, c] = await Promise.all([page(390), page(320), page(430)]);
  await a.goto(base);
  await a.waitForTimeout(850);
  await a.screenshot({ path: ".next/home.png" });
  await a.setViewportSize({ width: 1400, height: 850 });
  await a.waitForTimeout(850);
  await a.screenshot({ path: ".next/desktop.png" });
  await a.setViewportSize({ width: 390, height: 812 });
  await click(a, "Ma Sói");
  await a.waitForTimeout(800);
  await a.screenshot({path:".next/soi.png"});
  await click(a, "Đóng");
  await click(a, "Tạo phòng");
  await a.locator("input").fill("An");
  await click(a, "Tạo phòng ngay");
  await wait(a, "Phòng chờ");
  const code = new URL(a.url()).searchParams.get("room");
  assert.equal(code.length, 4);
  for (const [p, name] of [
    [b, "Bình"],
    [c, "Châu"],
  ]) {
    await p.goto(base + "/?room=" + code);
    await p.locator("input").first().fill(name);
    await click(p, "Tham gia");
    await wait(p, "Phòng chờ");
    if (p === b) {
      await p.waitForTimeout(750);
      await p.screenshot({ path: ".next/small.png" });
    }
    await fit(p);
  }
  await wait(a, "Bắt đầu ván");
  await a.waitForTimeout(850);
  await a.screenshot({ path: ".next/lobby.png" });
  await a.locator(".gallery").scrollIntoViewIfNeeded();
  await a.evaluate(()=>window.scrollTo(0,document.querySelector(".gallery").getBoundingClientRect().top+window.scrollY-10));
  await a.screenshot({path:".next/gallery.png"});
  await click(a, "Bắt đầu ván");
  const list = [a, b, c];
  for (const p of list) {
    await click(p, "Chạm để xem vai");
    const role = await p.locator(".guide h2").textContent();
    if (p === a) {
      await p.reload();
      await click(p, "Chạm để xem vai");
      assert.equal(await p.locator(".guide h2").textContent(), role);
      await p.waitForTimeout(850);
      await p.screenshot({ path: ".next/deal.png" });
    }
    await fit(p);
    await click(p, "Đã nhớ vai · Úp bài");
  }
  const other = await b.context().newPage();
  await b.close();
  await other.goto(base);
  await other.getByText(/Tiếp tục ·/).click();
  await wait(other, "Ban đêm");
  await other.waitForTimeout(750);
  await other.screenshot({ path: ".next/night.png" });
  list[1] = other;
  console.log("Vào phòng, khôi phục và nhận vai thành công", code);
  for (let i = 0; i < 23; i++) {
    if ((await body(a)).includes("Thảo luận")) break;
    for (const p of list) {
      if (await p.getByText("Bỏ qua lượt", { exact: true }).isVisible()) await click(p, "Bỏ qua lượt");
    }
    await a.waitForTimeout(5000);
  }
  await wait(a, "Thảo luận");
  await a.waitForTimeout(1300);
  await a.screenshot({ path: ".next/day.png" });
  a.on("dialog", (d) => d.accept());
  await click(a, "Bỏ phiếu sớm");
  await Promise.all(
    list.map(async (p, i) => {
      await wait(p, "Bỏ phiếu");
      await click(p, ["Bình", "An", "An"][i]);
      await p.getByText(/Xác nhận chọn/).click();
    }),
  );
  await Promise.all(
    list.map(async (p) => {
      await wait(p, "Kết quả");
      await fit(p);
    }),
  );
  await a.waitForTimeout(850);
  await a.screenshot({ path: ".next/result.png" });
  await click(a, "Chơi lại cùng phòng");
  await wait(c, "Phòng chờ");
  await c.emulateMedia({ reducedMotion: "reduce" });
  await c.goto(base + "/rules");
  await c.waitForTimeout(750);
  await fit(c);
  await c.screenshot({ path: ".next/rules.png" });
  assert.deepEqual(errors, []);
  console.log("Đã kiểm tra đủ bốn giai đoạn và chơi lại");
} finally {
  await browser.close();
}

