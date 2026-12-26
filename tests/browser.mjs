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
  p.on("response", (res) => {
    if (res.url() === base + "/api/room" && !res.ok())
      errors.push("API " + res.status() + " " + res.request().postDataJSON().op);
  });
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
async function confirmPractice(table) {
  await click(table, "Lật lá bài");
  await click(table, "Tôi đã sẵn sàng");
  await wait(table, "Đang đợi Phước, Phát");
  assert.equal(await table.locator(".dealt").count(), 0);
  await wait(table, "Đang đợi Phát");
  await table.locator(".night").waitFor();
}
try {
  const [a, b, c] = await Promise.all([page(390), page(320), page(430)]);
  await a.goto(base);
  await a.waitForTimeout(850);
  await a.getByRole("heading", { name: "Ma Sói 1 Đêm", exact: true }).waitFor();
  assert.match(await a.locator(".gameTheme").innerText(), /Làng Việt Dưới Trăng/);
  await a.locator(".villageGate").waitFor({ state: "hidden" });
  await fit(a);
  await a.screenshot({ path: ".next/home.png" });
  await a.setViewportSize({ width: 1400, height: 850 });
  await a.waitForTimeout(850);
  await a.screenshot({ path: ".next/desktop.png" });
  await a.setViewportSize({ width: 390, height: 812 });
  await click(a, "Lang Nhân");
  await a.waitForTimeout(800);
  await a.screenshot({ path: ".next/soi.png" });
  const councilImages = Promise.all([
    a.waitForRequest("**/chieu-san-dinh.webp"),
    a.waitForRequest("**/dan-hop-lang.webp"),
  ]);
  await click(a, "Chơi thử vai này");
  const practice = a.locator("dialog:has(.practice)");
  await confirmPractice(practice);
  await councilImages;
  await click(practice, "Có đồng bầy");
  await practice.locator(".recognize.wolf").waitFor();
  assert.equal(await practice.locator(".cardOwner").innerText(), "Bình");
  assert.equal(await practice.locator(".secret").count(), 0);
  await practice.locator(".recognize .journey").click();
  assert.equal(await practice.locator(".cardOwner").isVisible(), false);
  await practice.locator(".recognize .journey").click();
  await a.setViewportSize({ width: 320, height: 568 });
  await a.waitForTimeout(600);
  const finishNight = practice.getByRole("button", { name: "Tôi đã xem xong" });
  assert.ok(await finishNight.evaluate((button) => {
    const rect = button.getBoundingClientRect();
    return rect.bottom <= innerHeight && button.contains(document.elementFromPoint(rect.x + 12, rect.y + 20));
  }));
  await a.setViewportSize({ width: 390, height: 812 });
  await click(practice, "Đơn độc");
  assert.equal(await practice.getByText("Không xem bài").count(), 0);
  assert.equal(await practice.getByText("Hoàn thành lượt").count(), 0);
  await click(practice, "Bên trái");
  await practice.locator(".focused .seen").waitFor();
  const fieldImage = a.waitForRequest("**/dong-lua.webp");
  await click(practice, "Hoàn thành lượt");
  await wait(practice, "Lời kể trong làng");
  await fieldImage;
  await click(practice, "Bắt đầu bỏ phiếu");
  await click(practice, "Phát");
  await click(practice, "Loại Phát khỏi làng");
  await practice.locator(".verdict .spared").waitFor();
  await click(practice, "Chơi lại ván mẫu");
  await practice.locator(".discovery").waitFor();
  await click(practice, "Về hướng dẫn");
  await click(a, "Đóng");
  const requests = [];
  const trackRoom = (req) => {
    if (req.url().includes("/api/room")) requests.push(req.method());
  };
  a.on("request", trackRoom);
  await a.getByRole("link", { name: "Chơi thử một ván" }).click();
  await a.locator(".pickRole").waitFor();
  await click(a, "Thầy Bói");
  await click(a, "Bắt đầu ván thử");
  await click(a, "Lật lá bài");
  assert.equal(await a.locator(".dealActions, .lucide-eye, .lucide-eye-off").count(), 0);
  await click(a, "Úp bài");
  await confirmPractice(a);
  await click(a, "Bình");
  await a.locator(".focused .seen").waitFor();
  await click(a, "Hoàn thành lượt");
  await wait(a, "Lời kể trong làng");
  assert.equal(await a.locator(".circleSeats li").count(), 4);
  await click(a, "Thứ tự thức dậy");
  const wake = a.getByRole("dialog", { name: "Thứ tự thức dậy" });
  assert.equal(await wake.locator(".wakeOrder li").count(), 9);
  await click(wake, "Ví dụ đổi bài");
  await click(wake, "Không tráo bài");
  assert.match(await wake.locator(".wakeOutcome").innerText(), /Phe Lang Nhân thắng/);
  await click(wake, "Tráo bài của Lan và Mai");
  assert.match(await wake.locator(".wakeOutcome").innerText(), /Phe Dân thắng/);
  await click(wake, "Đóng");
  await fit(a);
  await click(a, "Bắt đầu bỏ phiếu");
  await click(a, "Bình");
  await click(a, "Loại Bình khỏi làng");
  await wait(a, "Bạn đã bỏ phiếu loại Bình");
  assert.match(await a.locator(".waitingLine").innerText(), /Đang đợi/);
  await a.locator(".strawMan").waitFor();
  assert.equal(await a.locator(".roleRow.result").count(), 4);
  assert.equal(await a.locator(".effigyLabel strong").innerText(), "Bình");
  assert.equal(await a.locator(".effigyLabel span").innerText(), "Lang Nhân");
  assert.equal(await a.locator(".outcome h2").innerText(), "Phe Dân thắng");
  assert.equal(await a.locator(".outcome aside").count(), 0);
  await fit(a);
  await click(a, "Chơi lại ván mẫu");
  await a.locator(".discovery").waitFor();
  await click(a, "Đổi vai");
  await a.locator(".pickRole").waitFor();
  await click(a, "Dân Làng");
  await click(a, "Bắt đầu ván thử");
  await confirmPractice(a);
  assert.equal(await a.getByRole("button", { name: "Đến sáng" }).count(), 0);
  assert.equal(await a.getByText("Làng đang ngủ…").count(), 1);
  assert.equal(await a.locator(".waitingLine").count(), 0);
  await wait(a, "Lời kể trong làng");
  assert.deepEqual(requests, []);
  a.off("request", trackRoom);
  await a.getByRole("link", { name: "Về trang chủ" }).click();
  await click(a, "Tạo phòng");
  await a.locator("input").fill("An");
  const roomCalls = [];
  const recordCommand = (req) => {
    if (req.url() === base + "/api/room") roomCalls.push(req.postDataJSON().op);
  };
  a.on("request", recordCommand);
  await click(a, "Tạo phòng ngay");
  await wait(a, "Phòng chờ");
  a.off("request", recordCommand);
  assert.deepEqual(roomCalls, ["create"]);
  const code = new URL(a.url()).searchParams.get("room");
  assert.equal(code.length, 4);
  const cues = await a.locator(".roomWords .cue").allTextContents();
  assert.equal(cues.length, 4);
  await click(a, "Mã QR");
  assert.deepEqual(await a.locator("dialog .cue").allTextContents(), cues);
  await click(a, "Đóng");
  for (const [p, name] of [
    [b, "Bình"],
    [c, "Châu"],
  ]) {
    if (p === b) {
      // A friend copied the address bar directly, without using the invite button.
      await p.goto(base + "/game?room=" + code.toLowerCase());
    } else {
      // A saved room code alone does not confer membership on this device.
      await p.goto(base);
      await p.evaluate((room) => localStorage.setItem("lang-viet.room", room), code);
      await p.goto(base + "/?room=" + code);
      await p.waitForFunction(() => localStorage.getItem("lang-viet.room") === null);
    }
    await p.getByRole("dialog", { name: "Vào phòng" }).waitFor();
    assert.equal(await p.locator("input").nth(1).inputValue(), code);
    assert.deepEqual(await p.locator("dialog .cue").allTextContents(), cues);
    await p.locator("input").first().fill(name);
    roomCalls.length = 0;
    p.on("request", recordCommand);
    await click(p, "Tham gia");
    await wait(p, "Phòng chờ");
    p.off("request", recordCommand);
    assert.deepEqual(roomCalls, ["join"]);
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
  await a.evaluate(() =>
    window.scrollTo(
      0,
      document.querySelector(".gallery").getBoundingClientRect().top + window.scrollY - 10,
    ),
  );
  await a.screenshot({ path: ".next/gallery.png" });
  await click(a, "Bắt đầu ván");
  await wait(a, "Nhận bài");
  await click(a, "Quản lý phòng");
  await click(a, "Tạm dừng ván");
  await wait(c, "Ván đang tạm dừng");
  await click(a, "Tiếp tục ván");
  await a.waitForTimeout(900);
  await a.screenshot({ path: ".next/dealt.png" });
  const list = [a, b, c];
  for (const p of list) {
    await click(p, "Lật lá bài");
    await wait(p, "Nhiệm vụ");
    const role = await p.locator(".guide h2").textContent();
    if (p === a) {
      await p.reload();
      await click(p, "Lật lá bài");
      assert.equal(await p.locator(".guide h2").textContent(), role);
      await p.waitForTimeout(850);
      await p.screenshot({ path: ".next/deal.png" });
      await click(a, "Xem các vai");
      await a.locator("dialog .gallery button").first().click();
      await a.locator("dialog .lesson").waitFor();
      assert.equal(await a.getByText("Chơi thử vai này").count(), 0);
      await a.keyboard.press("Escape");
      await a.keyboard.press("Escape");
    }
    await fit(p);
    assert.equal(await p.getByText("Chơi thử vai này").count(), 0);
    const first = await p.locator(".chapter").innerText();
    await click(p, "Cách thắng");
    assert.notEqual(await p.locator(".chapter").innerText(), first);
    await click(p, "Ví dụ");
    await click(p, "Nhiệm vụ");
    await click(p, "Thu gọn mật chỉ");
    await click(p, "Mở mật chỉ");
    assert.equal(await p.locator(".chapter").innerText(), first);
    assert.ok(await p.locator(".readyAction button").evaluate(el =>
      el.getBoundingClientRect().bottom <= innerHeight && window.scrollY === 0));
    await fit(p);
    if (p !== c) await p.screenshot({ path: p === a ? ".next/guide.png" : ".next/guide-small.png" });
    await click(p, "Tôi đã sẵn sàng");
    await p.locator(".dealt").waitFor({ state: "detached" });
    if (p === a) {
      await wait(a, "Bạn đã sẵn sàng!");
      await wait(a, "Đang đợi Bình, Châu");
      await a.waitForTimeout(600);
      await a.screenshot({ path: ".next/waiting.png" });
    }
    if (p === b) await wait(a, "Đang đợi Châu");
  }
  const other = await b.context().newPage();
  await b.close();
  await other.goto(base);
  await other.getByText(/Tiếp tục ·/).click();
  await wait(other, "Ban đêm");
  assert.equal(await other.locator(".readiness").count(), 0);
  await other.waitForTimeout(750);
  await other.screenshot({ path: ".next/night.png" });
  list[1] = other;
  console.log("Vào phòng, khôi phục và nhận vai thành công", code);
  let refreshed = false;
  for (let i = 0; i < 45; i++) {
    if ((await body(a)).includes("Thảo luận")) break;
    for (const p of list) {
      const pick = p.locator(".nightTable button");
      if (await pick.count()) {
        await fit(p);
        const direct = (await p.locator(".sight").count()) > 0;
        const seer = await p.getByRole("heading", { name: "Thầy Bói" }).isVisible();
        await pick.first().click();
        if (direct) {
          await p.locator(".sight .seen .face").first().waitFor();
          assert.equal(await p.locator(".sticky .gold").count(), 0);
          if (seer) {
            await p.reload();
            await p.locator(".sight .seen .face").waitFor();
            assert.equal(await p.locator(".sight button:enabled").count(), 2);
            await pick.nth(1).click();
            await p.locator(".sight .seen .face").nth(1).waitFor();
          }
        } else {
          if ((await body(p)).includes("Tráo Chủ")) {
            assert.ok(await p.locator(".night .sticky .gold").isDisabled());
            await pick.nth(1).click();
            await pick.nth(1).click();
            assert.ok(await p.locator(".night .sticky .gold").isDisabled());
            await pick.nth(1).click();
          }
          await p.waitForTimeout(300);
          await p.screenshot({ path: ".next/pick.png" });
          await p.locator(".night .sticky .gold").click();
          await p.locator(".receipt.swap").waitFor();
        }
        const result = p.locator(direct ? ".focused .seen" : ".receipt.swap");
        await result.first().waitFor();
        if (direct) {
          assert.equal(await p.locator(".secret, .focused p, .focused button:not(.seen)").count(), 0);
          assert.equal(await result.count(), seer ? 2 : 1);
          assert.doesNotMatch(await p.locator(".focused").innerText(), /Lá giữa/);
          const width = await result.first().evaluate((el) => el.offsetWidth);
          assert.ok(width >= (seer ? 128 : 185));
          await result.first().click();
          await p.locator(".focused .covered").first().waitFor();
          await p.locator(".focused .covered").first().click();
          await result.first().waitFor();
        }
        await p.waitForTimeout(1550);
        const label = direct ? (seer ? "seer" : "wolf") : "swap";
        await p.screenshot({ path: ".next/" + label + ".png" });
        console.log("Thao tác đã thực hiện", label);
        if (!refreshed) {
          const labels = await result.allInnerTexts();
          await p.reload();
          await result.first().waitFor();
          assert.deepEqual(await result.allInnerTexts(), labels);
          assert.equal(await p.locator(".nightTable:not(.focused .sight) button:enabled").count(), 0);
          refreshed = true;
        }
      }
      const finish = p.getByRole("button", { name: /Tôi đã xem xong|Hoàn thành lượt/ });
      if (await finish.isVisible()) await finish.click();
      await fit(p);
    }
    await a.waitForTimeout(400);
  }
  await wait(a, "Thảo luận");
  await a.waitForTimeout(1300);
  assert.equal(await a.locator(".circleSeats li").count(), 3);
  assert.equal(await a.locator(".circleSeats [aria-current] .seatName").innerText(), "An");
  await a.screenshot({ path: ".next/day.png" });
  await click(a, "Bắt đầu bỏ phiếu");
  await click(a.getByRole("alertdialog"), "Mở bỏ phiếu");
  await wait(a, "Bỏ phiếu");
  await click(a, "Bình");
  await click(a, "Loại Bình khỏi làng");
  await wait(a, "Bạn đã bỏ phiếu loại Bình");
  await wait(a, "Đang đợi Bình, Châu");
  await Promise.all(
    list.slice(1).map(async (p) => {
      await wait(p, "Bỏ phiếu");
      await click(p, "An");
      await click(p, "Loại An khỏi làng");
    }),
  );
  await Promise.all(
    list.map(async (p) => {
      await wait(p, "Kết quả");
      await fit(p);
    }),
  );
  await a.waitForTimeout(850);
  assert.deepEqual(await a.locator(".effigy strong").allTextContents(), ["An"]);
  await a.screenshot({ path: ".next/result.png" });
  await click(a, "Chơi lại cùng phòng");
  await wait(c, "Phòng chờ");
  await click(a, "Bắt đầu ván");
  await wait(c, "Nhận bài");
  await click(a, "Quản lý phòng");
  await click(a, "Chuyển quyền cho Châu");
  await click(a.getByRole("alertdialog"), "Chuyển quyền");
  await click(c, "Quản lý phòng");
  await click(c, "Mời Bình ra khỏi phòng");
  await click(c.getByRole("alertdialog"), "Mời ra");
  await other.waitForURL(base + "/", { timeout: 10000 });
  await click(c, "Quản lý phòng");
  await click(c, "Hủy ván");
  await click(c.getByRole("alertdialog"), "Hủy ván");
  await wait(a, "Phòng chờ");
  await c.emulateMedia({ reducedMotion: "reduce" });
  await c.goto(base + "/rules");
  await c.waitForTimeout(750);
  await fit(c);
  await c.screenshot({ path: ".next/rules.png" });
  assert.equal(await c.locator("#thu-tu .wakeOrder li").count(), 9);
  await c.getByRole("link", { name: "12 vai" }).click();
  await c.waitForURL(base + "/rules#vai");
  assert.equal(await c.locator("#vai .gallery button").count(), 12);
  await click(c, "Thầy Bói");
  await click(c, "Chơi thử vai này");
  const guideTrial = c.locator("dialog:has(.practice)");
  await confirmPractice(guideTrial);
  await click(guideTrial, "Về hướng dẫn");
  await click(c, "Đóng");
  await c.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const home = c.getByRole("link", { name: "Về trang chủ" });
  assert.ok(await home.evaluate((link) => link.getBoundingClientRect().top >= 0));
  await home.click();
  await c.waitForURL(base + "/");
  assert.deepEqual(errors, []);
  console.log("Đã kiểm tra đủ bốn giai đoạn và chơi lại");
} finally {
  await browser.close();
}
