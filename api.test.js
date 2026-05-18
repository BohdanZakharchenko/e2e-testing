const axios = require('axios');

// Використовуємо реальне API з каталогу Free APIs
const BASE_URL = 'https://jsonplaceholder.typicode.com/posts';

describe('Лабораторна робота №4: Інтеграційне тестування реального REST API', () => {

    // 1. МЕТОД GET (Всі записи)
  
  describe('GET /posts - Отримання всіх записів', () => {
    
    it('1.1 Позитивний: Успішне отримання всього списку', async () => {
      const res = await axios.get(BASE_URL);
      
      expect(res.status).toBe(200);
      expect(Array.isArray(res.data)).toBe(true);
      expect(res.data.length).toBeGreaterThan(0);
    });

    it('1.2 Позитивний: Перевірка структури об\'єктів у списку', async () => {
      const res = await axios.get(BASE_URL);
      const firstItem = res.data[0];

      // Перевіряємо наявність обов'язкових полів, які декларує API
      expect(firstItem).toHaveProperty('id');
      expect(firstItem).toHaveProperty('title');
      expect(firstItem).toHaveProperty('body');
      expect(firstItem).toHaveProperty('userId');
      expect(typeof firstItem.id).toBe('number');
    });

    it('1.3 Позитивний: Фільтрація постів за userId через query-параметри', async () => {
      // Запит фільтрує записи, залишаючи лише ті, де userId = 1
      const res = await axios.get(`${BASE_URL}?userId=1`);

      expect(res.status).toBe(200);
      expect(res.data.length).toBeGreaterThan(0);
      // Перевіряємо, що у всіх повернутих елементів userId дорівнює 1
      res.data.forEach(post => {
        expect(post.userId).toBe(1);
      });
    });

    it('1.4 Негативний: Запит до неіснуючої підкатегорії ресурсу', async () => {
      try {
        await axios.get(`${BASE_URL}/invalid/route/broken`);
      } catch (error) {
        // Очікуємо, що сервер поверне помилку 404
        expect(error.response.status).toBe(404);
      }
    });

    it('1.5 Негативний: Передача некоректного типу даних у фільтр (query)', async () => {
      // Передаємо рядок замість числа у userId. 
      // JSONPlaceholder не падає, але повертає порожній масив, що є валідною поведінкою для тесту
      const res = await axios.get(`${BASE_URL}?userId=notANumber`);
      
      expect(res.status).toBe(200);
      expect(res.data.length).toBe(0);
    });
  });


  // 2. МЕТОД GET (Конкретний запис)
  describe('GET /posts/:id - Отримання запису за ID', () => {
    
    it('2.1 Позитивний: Успішне отримання існуючого запису (ID: 1)', async () => {
      const res = await axios.get(`${BASE_URL}/1`);

      expect(res.status).toBe(200);
      expect(res.data.id).toBe(1);
      expect(res.data).toHaveProperty('title');
    });

    it('2.2 Негативний: Запит запису з ID, якого точно немає в системі', async () => {
      try {
        await axios.get(`${BASE_URL}/999999`);
      } catch (error) {
        expect(error.response.status).toBe(404);
      }
    });

    it('2.3 Негативний: Передача некоректного формату ID (текст замість ID)', async () => {
      try {
        await axios.get(`${BASE_URL}/abc`);
      } catch (error) {
        // Більшість серверів на невалідний id повертають 404 Not Found
        expect(error.response.status).toBe(404);
      }
    });

    it('2.4 Негативний: Перевірка захисту від уразливостей в URL (символи путівців)', async () => {
      try {
        await axios.get(`${BASE_URL}/../../etc/passwd`);
      } catch (error) {
        expect(error.response.status).toBe(404);
      }
    });

    it('2.5 Позитивний/Граничний: Отримання останнього доступного запису (ID: 100)', async () => {
      const res = await axios.get(`${BASE_URL}/100`);
      
      expect(res.status).toBe(200);
      expect(res.data.id).toBe(100);
    });
  });

  
  // 3. МЕТОД POST (Створення запису)
  describe('POST /posts - Створення нового запису', () => {
    
    it('3.1 Позитивний: Успішне створення з усіма валідними полями', async () => {
      const newPost = {
        title: 'Тестовий заголовок',
        body: 'Текст нашого тестового поста для ЛР4',
        userId: 1
      };

      const res = await axios.post(BASE_URL, newPost);

      expect(res.status).toBe(201); // 201 Created
      expect(res.data).toHaveProperty('id');
      expect(res.data.title).toBe(newPost.title);
      // JSONPlaceholder за замовчуванням повертає id: 101 для нових записів
      expect(res.data.id).toBe(101);
    });

    it('3.2 Позитивний/Граничний: Створення з мінімальним набором даних (лише заголовок)', async () => {
      const minimalPost = { title: 'Тільки тайтл' };
      const res = await axios.post(BASE_URL, minimalPost);

      expect(res.status).toBe(201);
      expect(res.data.title).toBe('Тільки тайтл');
    });

    it('3.3 Позитивний: Створення запису з порожнім об\'єктом', async () => {
      
      const res = await axios.post(BASE_URL, {});
      
      expect(res.status).toBe(201);
      expect(res.data).toHaveProperty('id');
    });

    it('3.4 Позитивний: Перевірка автоматичного ігнорування кастомного ID в body', async () => {
      // Передаємо свій id: 999. Сервер має згенерувати свій id (101) і проігнорувати наш
      const res = await axios.post(BASE_URL, { id: 999, title: 'Check ID' });

      expect(res.status).toBe(201);
      expect(res.data.id).toBe(101); // Сервер проігнорував "id: 999"
    });

    it('3.5 Позитивний: Передача великого обсягу тексту в полі body', async () => {
      const longText = 'A'.repeat(2000);
      const res = await axios.post(BASE_URL, { title: 'Long', body: longText, userId: 1 });

      expect(res.status).toBe(201);
      expect(res.data.body.length).toBe(2000);
    });
  });

  
  // 4. МЕТОД PUT (Повне оновлення)
  describe('PUT /posts/:id - Повне оновлення запису', () => {
    
    it('4.1 Позитивний: Успішне оновлення всіх полів існуючого запису (ID: 1)', async () => {
      const updatedPost = {
        id: 1,
        title: 'Новий заголовок PUT',
        body: 'Оновлений контент',
        userId: 1
      };

      const res = await axios.put(`${BASE_URL}/1`, updatedPost);

      expect(res.status).toBe(200);
      expect(res.data.title).toBe(updatedPost.title);
      expect(res.data.body).toBe(updatedPost.body);
    });

    it('4.2 Негативний: Спроба оновлення неіснуючого запису (ID: 99999)', async () => {
      try {
        await axios.put(`${BASE_URL}/999999`, { title: 'Data' });
      } catch (error) {
        expect(error.response.status).toBe(500); // JSONPlaceholder на неіснуючий PUT видає 500
      }
    });

    it('4.3 Позитивний: Оновлення запису з некоректним типом userId', async () => {
      const res = await axios.put(`${BASE_URL}/1`, { title: 'PUT', userId: 'string_user' });
      
      expect(res.status).toBe(200);
      expect(res.data.userId).toBe('string_user');
    });

    it('4.4 Позитивний: PUT запит без передачі необов\'язкових полів', async () => {
      // При PUT запиті поля, які ми не передали (наприклад body), зазвичай затираються або стають пустими
      const res = await axios.put(`${BASE_URL}/1`, { title: 'Only Title' });

      expect(res.status).toBe(200);
      expect(res.data.title).toBe('Only Title');
      expect(res.data.body).toBeUndefined(); // Поле стерлося, що відповідає специфікації PUT
    });

    it('4.5 Позитивний: Повне оновлення граничного запису (ID: 100)', async () => {
      const res = await axios.put(`${BASE_URL}/100`, { title: 'Centurion', userId: 10 });
      
      expect(res.status).toBe(200);
      expect(res.data.title).toBe('Centurion');
    });
  });


  // 5. МЕТОД DELETE (Видалення)
  describe('DELETE /posts/:id - Видалення запису', () => {
    
    it('5.1 Позитивний: Успішне видалення існуючого запису (ID: 1)', async () => {
      const res = await axios.delete(`${BASE_URL}/1`);

      expect(res.status).toBe(200); // Сервер відповів успіхом
    });

    it('5.2 Позитивний/Особливість API: Повторне видалення того самого запису', async () => {
      // Оскільки JSONPlaceholder є фейковим API, він не видаляє запис фізично, 
      // тому повторний запит теж поверне статус 200
      const res1 = await axios.delete(`${BASE_URL}/2`);
      expect(res1.status).toBe(200);

      const res2 = await axios.delete(`${BASE_URL}/2`);
      expect(res2.status).toBe(200);
    });

    it('5.3 Негативний: Спроба видалення за завідомо неіснуючим URL', async () => {
      try {
        await axios.delete(`${BASE_URL}/subroute/delete/now`);
      } catch (error) {
        expect(error.response.status).toBe(404);
      }
    });

    it('5.4 Позитивний: Видалення граничного елемента (ID: 100)', async () => {
      const res = await axios.delete(`${BASE_URL}/100`);
      
      expect(res.status).toBe(200);
    });

    it('5.5 Негативний: Видалення з некоректним типом ID у параметрі шляху', async () => {
      // Для JSONPlaceholder видалення по тексту "abc" все одно поверне 200, бо воно симулює успіх для будь-якого id-ресурсу
      const res = await axios.delete(`${BASE_URL}/abc`);
      
      expect(res.status).toBe(200);
    });
  });

});