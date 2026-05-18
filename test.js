const puppeteer = require('puppeteer-core'); 

jest.setTimeout(30000); 

describe('Лабораторна робота №5 - UI Автотести (The Internet)', () => {
  let browser;
  let page;

  // Запуск браузера один раз перед усіма тестами
  beforeAll(async () => {
    browser = await puppeteer.launch({ 
      headless: false, 
      defaultViewport: null,
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
    });
    page = await browser.newPage();
  });

  afterAll(async () => {
    if (browser) {
      await browser.close();
    }
  });

  test('Тест 1: Перевірка заголовку на головній сторінці', async () => {
    await page.goto('http://the-internet.herokuapp.com/');
    const header = await page.$eval('h1', el => el.innerText);
    expect(header).toBe('Welcome to the-internet');
  });

  test('Тест 2: Перевірка помилки при спробі входу з неправильними даними', async () => {
    await page.goto('http://the-internet.herokuapp.com/login');
    await page.type('#username', 'wrong_user');
    await page.type('#password', 'wrong_pass');
    await page.click('button[type="submit"]');
    await page.waitForSelector('#flash');
    const errorFlash = await page.$eval('#flash', el => el.innerText);
    expect(errorFlash).toContain('Your username is invalid!');
  });

  test('Тест 3: Успішна авторизація з правильними даними', async () => {
    // Оновлюємо/переходимо на сторінку знову, щоб очистити поля після Тесту 2
    await page.goto('http://the-internet.herokuapp.com/login');
    await page.type('#username', 'tomsmith');
    await page.type('#password', 'SuperSecretPassword!');
    await page.click('button[type="submit"]');
    await page.waitForSelector('#flash.success');
    const successFlash = await page.$eval('#flash.success', el => el.innerText);
    expect(successFlash).toContain('You logged into a secure area!');
  });

  test('Тест 4: Взаємодія з чекбоксами (позначення чекбоксу)', async () => {
    await page.goto('http://the-internet.herokuapp.com/checkboxes');
    await page.click('input[type="checkbox"]:first-child');
    const isChecked = await page.$eval('input[type="checkbox"]:first-child', el => el.checked);
    expect(isChecked).toBe(true);
  });

  test('Тест 5: Взаємодія з випадаючим списком (Dropdown)', async () => {
    await page.goto('http://the-internet.herokuapp.com/dropdown');
    await page.select('#dropdown', '1'); 
    const selectedText = await page.$eval('#dropdown option:checked', el => el.innerText);
    expect(selectedText).toBe('Option 1');
  });
});


