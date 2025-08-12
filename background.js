
/*
chrome.action.onClicked.addListener(async (tab) => {
  const tabs = await chrome.tabs.query({ url: '*://chat.deepseek.com/*' });
  if (tabs.length === 0) return;
  const tabId = tabs[0].id;

  await chrome.scripting.executeScript({
    target: { tabId},
    func: async () => {
      const textarea = document.getElementById('chat-input');
      if (!textarea) {
        console.log('Поле ввода не найдено');
        return;
      }

      textarea.focus();
      try {
        document.execCommand('paste');
      } catch (err) {
        console.error('Ошибка вставки:', err);
      }
    }
  })
});
*/

const pasteFromClipboard = async () => {
  const tabs = await chrome.tabs.query({ url: '*://chat.deepseek.com/*' });
  if (tabs.length === 0) return;
  const tabId = tabs[0].id;

  await chrome.scripting.executeScript({
    target: { tabId},
    func: async () => {
      const textarea = document.getElementById('chat-input');
      if (!textarea) {
        console.log('Поле ввода не найдено');
        return;
      }

      textarea.focus();
      try {
        document.execCommand('paste');
      } catch (err) {
        console.error('Ошибка вставки:', err);
      }
    }
  })
}


function updateDeepSeekTab() {
  chrome.tabs.query({url: "*://chat.deepseek.com/*"}, (tabs) => {
    if (tabs.length > 0) {
      chrome.tabs.reload(tabs[0].id);
      
    } else {
      console.log("No DeepSeek chat tabs found");
    }
  });
}

async function sendRequest() {
  const tabs = await chrome.tabs.query({ url: '*://chat.deepseek.com/*' });
  if (tabs.length === 0) return;
  const tabId = tabs[0].id;

  await chrome.scripting.executeScript({
    target: { tabId },
    func: async () => {
      const textarea = document.getElementById('chat-input');
      if (!textarea) {
        console.log('Поле ввода не найдено');
        return;
      }

      // Находим родительский элемент textarea
      const textareaParent = textarea.parentElement;
      if (!textareaParent) return;

      // Находим следующий элемент после родителя
      const textareaParentNextSibling = textareaParent.nextElementSibling;
      if (!textareaParentNextSibling) return;

      // Находим все кнопки внутри этого элемента
      const buttons = textareaParentNextSibling.querySelectorAll('div[role="button"]');
      if (!buttons || buttons.length === 0) return;

      // Берем последнюю кнопку
      const lastButton = buttons[buttons.length - 1];
      
      // Создаем и вызываем событие клика
      const clickEvent = new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        view: window
      });
      
      lastButton.dispatchEvent(clickEvent);
      console.log('Клик по кнопке выполнен');
    }
  });
}



chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  switch (request.action) {
    case "paste":
      pasteFromClipboard();
      break;

    case "update":
      updateDeepSeekTab()
      break;

    case "request":
      sendRequest();
      break;
  }
});
