/*chrome.runtime.onMessage.addListener(async (message) => {
  if (message.action === 'pasteImage') {
    const textarea = document.getElementById('chat-input');
    if (!textarea) return;

    try {
      // Создаем временный элемент для вставки
      const tempDiv = document.createElement('div');
      tempDiv.contentEditable = true;
      document.body.appendChild(tempDiv);

      const img = document.createElement('img');
      img.src = `data:image/png;base64,${message.imageData}`;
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
    } catch (error) {
      console.error('Ошибка вставки:', error);
    }
  }
});
*/
