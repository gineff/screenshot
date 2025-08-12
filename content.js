let startX, startY, selectionBox;

document.addEventListener('mousedown', (e) => {

  if (!(e.ctrlKey && e.shiftKey)) return;

  startX = e.clientX;
  startY = e.clientY;

  selectionBox = document.createElement('div');
  Object.assign(selectionBox.style, {
    position: 'fixed',
    left: `${startX}px`,
    top: `${startY}px`,
    border: '2px dashed #09f',
    backgroundColor: 'rgba(0, 153, 255, 0.2)',
    zIndex: 999999,
  });
  document.body.appendChild(selectionBox);

  function onMouseMove(ev) {
    const x = Math.min(ev.clientX, startX);
    const y = Math.min(ev.clientY, startY);
    const w = Math.abs(ev.clientX - startX);
    const h = Math.abs(ev.clientY - startY);

    Object.assign(selectionBox.style, {
      left: `${x}px`,
      top: `${y}px`,
      width: `${w}px`,
      height: `${h}px`
    });
  }



  async function onMouseUp(ev) {
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);

    const rect = selectionBox.getBoundingClientRect();
    selectionBox.remove();


      const dpr = window.devicePixelRatio || 1;

  // Сделать скриншот всей страницы
    const canvas = await html2canvas(document.body, {
      scale: dpr,
      useCORS: true,
      allowTaint: true
    });

    // Создать новый canvas с нужными размерами
    const croppedCanvas = document.createElement('canvas');
    croppedCanvas.width = rect.width * dpr;
    croppedCanvas.height = rect.height * dpr;
    const ctx = croppedCanvas.getContext('2d');

    // Вырезать нужную часть из общего скриншота
    ctx.drawImage(
      canvas,
      rect.left * dpr, rect.top * dpr,        // источник (x, y)
      rect.width * dpr, rect.height * dpr,    // источник (w, h)
      0, 0,                                   // на канвасе
      rect.width * dpr, rect.height * dpr
    );



    // Скопировать в буфер обмена
    croppedCanvas.toBlob(async (blob) => {
      try {
        navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ]).then(() => {
          console.log('Скриншот скопирован!')
              chrome.runtime.sendMessage({ 
                action: "paste",
              });
        });
      }catch (error) {
        console.error('❌ Ошибка :', error);
      }
      /*try {
        const formData = new FormData();
        formData.append('screenshot', blob, 'screenshot.png');

        const response = await fetch('http://localhost:3000/upload', {
          method: 'POST',
          body: formData
        });

        if (response.ok) {
          console.log('✅ Скриншот успешно отправлен на сервер');
        } else {
          console.error('❌ Ошибка при отправке:', await response.text());
        }
      } catch (error) {
        console.error('❌ Ошибка сети:', error);
      }*/
    }, 'image/png');


  }

  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('mouseup', onMouseUp);
});
