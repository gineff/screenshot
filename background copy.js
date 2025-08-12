class ScreenshotMonitor {
  constructor() {
    this.lastHash = null;
    this.interval = null;
    this.checkInterval = 30000;
  }

  async start() {
    if (this.interval) return;
    console.log('Запуск мониторинга скриншотов...');
    this.interval = setInterval(() => this.checkAndProcessScreenshot(), this.checkInterval);
  }

  async checkAndProcessScreenshot() {
    try {
      const response = await fetch('http://localhost:3000/screen', {
        cache: 'no-store'
      });
      
      if (!response.ok) return;

      const imageBlob = await response.blob();
      const buffer = await imageBlob.arrayBuffer();
      const currentHash = await this.hashBuffer(buffer);

      if (currentHash === this.lastHash) return;

      this.lastHash = currentHash;
      console.log('Обнаружен новый скриншот');

      // Получаем активную вкладку чата
      const [tab] = await chrome.tabs.query({ 
        url: '*://chat.deepseek.com/*',
        active: true
      });

      if (!tab) return;

      // Отправляем данные в content script для обработки
      await chrome.tabs.sendMessage(tab.id, {
        action: 'processScreenshot',
        imageData: await this.blobToBase64(imageBlob)
      });

    } catch (error) {
      console.error('Ошибка:', error.message);
    }
  }

  async blobToBase64(blob) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.readAsDataURL(blob);
    });
  }

  async hashBuffer(buffer) {
    const hash = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(hash)).join('');
  }
}

// Content script (должен быть зарегистрирован в manifest.json)
chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  if (message.action === 'processScreenshot') {
    await processScreenshot(message.imageData);
  }
});

async function processScreenshot(base64Image) {
  try {
    const textarea = document.getElementById('chat-input');
    if (!textarea) return;

    // Создаем временный элемент для вставки
    const tempDiv = document.createElement('div');
    tempDiv.contentEditable = true;
    document.body.appendChild(tempDiv);

    // Вставляем изображение
    const img = document.createElement('img');
    img.src = `data:image/png;base64,${base64Image}`;
    tempDiv.appendChild(img);

    // Копируем и вставляем
    const range = document.createRange();
    range.selectNodeContents(tempDiv);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    
    textarea.focus();
    document.execCommand('paste');
    tempDiv.remove();

    console.log('Скриншот успешно вставлен');
  } catch (error) {
    console.error('Ошибка вставки:', error);
  }
}

// Инициализация
const monitor = new ScreenshotMonitor();
monitor.start();



// Копирование в буфер и вставка в чат
async function copyToClipboardAndInsert(imageBlob) {
  const tabs = await chrome.tabs.query({ url: '*://chat.deepseek.com/*' });
  
  if (tabs.length === 0) {
    console.log('Вкладка чата не найдена');
    return;
  }

  const tabId = tabs[0].id;

  try {
    // Копируем изображение в буфер обмена
    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': imageBlob })
    ]);
    console.log('Изображение скопировано в буфер');

    // Вставляем из буфера в чат
    await chrome.scripting.executeScript({
      target: { tabId },
      func: async () => {
        const textarea = document.getElementById('chat-input');
        if (!textarea) {
          console.log('Поле ввода не найдено');
          return;
        }

        textarea.focus();
        
        try {
          // Читаем из буфера обмена и вставляем
          const clipboardItems = await navigator.clipboard.read();
          for (const item of clipboardItems) {
            if (item.types.includes('image/png')) {
              await item.getType('image/png'); // Это инициирует вставку
              break;
            }
          }
          
          // Прокручиваем вниз
          textarea.scrollIntoView({ behavior: 'smooth', block: 'end' });
        } catch (err) {
          console.error('Ошибка вставки:', err);
        }
      }
    });
  } catch (error) {
    console.error('Ошибка работы с буфером:', error);
  }
}
