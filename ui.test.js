const puppeteer = require('puppeteer-core');

describe('Лабораторна робота №6: UI тестування інтернет-магазину TutorialsNinja', () => {
    let browser;
    let page;
    
    // Збільшений таймаут для стабільності всього набору тестів
    jest.setTimeout(40000); 

    beforeAll(async () => {
        browser = await puppeteer.launch({
            headless: false, // Бачимо виконання на власні очі
            slowMo: 50,      // Комфортна затримка дій користувача
            executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 
            args: ['--start-maximized']
        });
        page = await browser.newPage();
        await page.setViewport({ width: 1366, height: 768 });
    });

    afterAll(async () => {
        if (browser) {
            await browser.close();
        }
    });

    // --- Сценарій 1 ---
    test('Сценарій 1: Користувач успішно шукає товар через пошуковий рядок', async () => {
        // Відкриваємо головну сторінку
        await page.goto('https://tutorialsninja.com/demo/', { waitUntil: 'domcontentloaded' });
        
        const searchInputSelector = 'input[name="search"]';
        await page.waitForSelector(searchInputSelector, { visible: true });
        
        // Вводимо назву товару та натискаємо Enter
        await page.type(searchInputSelector, 'iPhone');
        await page.keyboard.press('Enter');
        
        // Очікуємо появу контейнера результатів пошуку
        const productLayoutSelector = '.product-layout';
        await page.waitForSelector(productLayoutSelector, { timeout: 10000 });
        
        // Перевіряємо, чи ми перейшли на сторінку результатів пошуку
        const currentUrl = page.url();
        expect(currentUrl).toContain('route=product/search');
        
        // Перевіряємо, чи знайшовся хоча б один товар
        const productsCount = await page.$$eval(productLayoutSelector, el => el.length);
        expect(productsCount).toBeGreaterThan(0);
    });

    // --- Сценарій 2 ---
    test('Сценарій 2: Перехід у картку товару та перевірка деталей', async () => {
        // Переходимо безпосередньо на сторінку результатів пошуку, щоб тест був ізольованим
        await page.goto('https://tutorialsninja.com/demo/index.php?route=product/search&search=iPhone', { waitUntil: 'domcontentloaded' });
        
        // Знаходимо посилання на перший товар у списку результатів
        const firstProductLink = '.product-layout .caption h4 a';
        await page.waitForSelector(firstProductLink, { visible: true });
        
        // Клікаємо по ньому та чекаємо переходу на сторінку товару
        await Promise.all([
            page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
            page.click(firstProductLink)
        ]);
        
        // Перевіряємо, чи в URL є маркер сторінки опису товару
        expect(page.url()).toContain('route=product/product');
        
        // Перевіряємо, чи відображається заголовок товару (тег h1)
        const headerSelector = '#content h1';
        await page.waitForSelector(headerSelector);
        const productTitle = await page.$eval(headerSelector, el => el.innerText);
        expect(productTitle).toBe('iPhone');
    });

    // --- Сценарій 3 ---
    test('Сценарій 3: Додавання обраного товару до кошика', async () => {
        // Відкриваємо безпосередньо сторінку потрібного нам iPhone
        await page.goto('https://tutorialsninja.com/demo/index.php?route=product/product&product_id=40', { waitUntil: 'domcontentloaded' });
        
        // Точний ID кнопки додавання в кошик на цьому рушії
        const addToCartButton = '#button-cart';
        await page.waitForSelector(addToCartButton, { visible: true });
        
        // Тиснемо кнопку "Add to Cart"
        await page.click(addToCartButton);
        
        // Очікуємо зелений алерт про успішне додавання
        const successAlertSelector = '.alert-success';
        await page.waitForSelector(successAlertSelector, { timeout: 10000 });
        
        // Перевіряємо текст сповіщення
        const alertText = await page.$eval(successAlertSelector, el => el.innerText);
        expect(alertText).toContain('Success: You have added');
        
        // Додатково перевіряємо, що лічильник у кнопці кошика у верхній шапці змінився
        const cartTotalSelector = '#cart-total';
        const cartText = await page.$eval(cartTotalSelector, el => el.innerText);
        expect(cartText).not.toContain('0 item(s)');
    });
});