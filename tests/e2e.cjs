/* eslint-disable @typescript-eslint/no-require-imports -- скрипт Node.js (CommonJS) */
/**
 * Сквозной тест основных пользовательских сценариев (Playwright).
 * Требует запущенные API (http://localhost:8000) и фронтенд (http://localhost:3000)
 * и свежеимпортированную демо-базу.
 *   node tests/e2e.cjs
 */
const { chromium } = require("playwright");

const BASE = process.env.APP_URL ?? "http://localhost:3000";
let passed = 0;
let failed = 0;

async function step(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  ✓ ${name}`);
  } catch (e) {
    failed++;
    console.log(`  ✗ ${name}\n    ${String(e.message).split("\n")[0]}`);
  }
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await step("Защищённая страница перенаправляет на вход", async () => {
    await page.goto(`${BASE}/dashboard`);
    await page.waitForURL(/\/login/);
  });

  await step("Валидация формы входа", async () => {
    await page.click("button[type=submit]");
    await page.getByText("Введите email").waitFor();
  });

  await step("Неверный пароль → сообщение об ошибке", async () => {
    await page.fill("#email", "demo@habitflow.ru");
    await page.fill("#password", "wrong-pass1");
    await page.click("button[type=submit]");
    await page.getByText("Неверный email или пароль").waitFor();
  });

  await step("Вход демо-пользователя", async () => {
    await page.fill("#password", "Demo12345");
    await page.click("button[type=submit]");
    await page.waitForURL(/\/dashboard/);
    await page.getByText("Алексей", { exact: false }).first().waitFor();
  });

  await step("Отметка простой привычки (анимация + XP без перезагрузки)", async () => {
    // Снимаем и снова ставим отметку «Утренняя зарядка»
    const btn = page.getByRole("button", { name: /Снять отметку «Утренняя зарядка»/ });
    await btn.click();
    await page.getByRole("button", { name: /Отметить «Утренняя зарядка» выполненной/ }).click();
    await page.getByText("+10 XP").first().waitFor({ timeout: 4000 });
    await page.getByRole("button", { name: /Снять отметку «Утренняя зарядка»/ }).waitFor();
  });

  await step("Частичное выполнение количественной привычки", async () => {
    await page.getByRole("button", { name: /Внести прогресс «Выпивать 2 литра воды»/ }).click();
    await page.getByRole("button", { name: "0,5" }).first().click().catch(async () => page.getByRole("button", { name: /0[.,]5/ }).first().click());
    await page.getByText(/1,5 л \/ 2 л/).first().waitFor({ timeout: 5000 });
    await page.keyboard.press("Escape");
  });

  await step("Создание привычки: клиентская валидация", async () => {
    await page.getByRole("button", { name: "Новая привычка" }).first().click();
    await page.getByRole("dialog").waitFor();
    await page.getByRole("dialog").getByRole("button", { name: /Создать/ }).click();
    await page.getByText("Минимум 2 символа").waitFor();
  });

  await step("Создание количественной привычки по дням недели с напоминанием", async () => {
    const dialog = page.getByRole("dialog");
    await dialog.locator("#habit-name").fill("Отжимания E2E");
    await dialog.getByRole("radio", { name: /Количество/ }).click();
    await dialog.locator("#habit-target").fill("30");
    await dialog.locator("#habit-unit").fill("раз");
    await dialog.getByRole("combobox", { name: "Периодичность" }).click();
    await page.getByRole("option", { name: "По дням недели" }).click();
    await dialog.getByRole("switch", { name: "Включить напоминание" }).click();
    await dialog.getByRole("button", { name: /Создать/ }).click();
    await page.getByText("Привычка «Отжимания E2E» создана").waitFor();
  });

  await step("Привычка появилась в списке, открывается детальная страница", async () => {
    await page.goto(`${BASE}/habits`);
    await page.getByRole("link", { name: "Отжимания E2E" }).click();
    await page.waitForURL(/\/habits\/\d+/);
    await page.getByText("История за 12 недель").waitFor();
  });

  await step("Архивация и восстановление", async () => {
    await page.getByRole("button", { name: "В архив" }).click();
    await page.getByText("перенесена в архив").waitFor();
    await page.getByRole("button", { name: "Восстановить" }).click();
    await page.getByText("снова активна").waitFor();
  });

  await step("Удаление с подтверждением", async () => {
    await page.getByRole("button", { name: "Удалить привычку" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Удалить" }).click();
    await page.waitForURL(/\/habits$/);
    await page.getByText("Привычка удалена").waitFor();
  });

  await step("Календарь: месяц, выбор прошедшего дня", async () => {
    await page.goto(`${BASE}/calendar`);
    await page.getByRole("grid", { name: "Месяц" }).waitFor();
    await page.getByRole("button", { name: /Вчера|выполнено/ }).first().click();
    await page.getByRole("radio", { name: "Неделя" }).click();
  });

  await step("Статистика: переключение периодов", async () => {
    await page.goto(`${BASE}/statistics`);
    await page.getByText("Успешность привычек").waitFor();
    await page.getByRole("radio", { name: "Месяц" }).click();
    await page.getByRole("radio", { name: "Год" }).click();
    await page.getByText("Выполнение по месяцам").waitFor();
  });

  await step("Библиотека: поиск и добавление шаблона", async () => {
    await page.goto(`${BASE}/templates`);
    await page.getByLabel("Поиск шаблонов").fill("медитац");
    await page.getByText("Медитация").first().waitFor();
    await page.getByRole("button", { name: "Добавить в мои привычки" }).first().click();
    await page.getByRole("dialog").getByText("Добавить из библиотеки").waitFor();
    await page.keyboard.press("Escape");
  });

  await step("Уведомления: прочитать все", async () => {
    await page.goto(`${BASE}/notifications`);
    const btn = page.getByRole("button", { name: "Прочитать все" });
    if (await btn.isEnabled()) {
      await btn.click();
      await page.getByText("Все уведомления прочитаны").first().waitFor();
    }
  });

  await step("Пользователь не попадает в админку", async () => {
    await page.goto(`${BASE}/admin`);
    await page.waitForURL(/\/dashboard/);
  });

  await step("Выход", async () => {
    await page.goto(`${BASE}/profile`);
    await page.getByRole("button", { name: "Выйти из аккаунта" }).click();
    await page.waitForURL(/\/login/);
  });

  await step("Админ: вход, список пользователей, поиск", async () => {
    await page.fill("#email", "admin@habitflow.ru");
    await page.fill("#password", "Admin12345");
    await page.click("button[type=submit]");
    await page.waitForURL(/\/admin/);
    await page.goto(`${BASE}/admin/users`);
    await page.getByLabel("Поиск пользователей").fill("igor");
    await page.getByText("igor@habitflow.ru").waitFor();
  });

  await step("Админ: создание и удаление категории", async () => {
    await page.goto(`${BASE}/admin/categories`);
    await page.getByRole("button", { name: "Новая категория" }).click();
    await page.locator("#c-name").fill("Хобби E2E");
    await page.getByRole("dialog").getByRole("button", { name: "Сохранить" }).click();
    await page.getByText("Хобби E2E").waitFor();
    await page.getByRole("button", { name: "Удалить «Хобби E2E»" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Удалить" }).click();
    await page.getByText("Категория: удалено").waitFor();
  });

  if (errors.length) {
    failed++;
    console.log("  ✗ Ошибки JavaScript на странице:", errors.slice(0, 3));
  }

  await browser.close();
  console.log(`\nИтого: ${passed} пройдено, ${failed} с ошибками`);
  process.exit(failed ? 1 : 0);
})();
