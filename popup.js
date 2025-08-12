document.addEventListener('DOMContentLoaded', function() {
  document.getElementById('option1').addEventListener('click', function() {
    chrome.runtime.sendMessage({ 
      action: "paste",
    });
  });
  
  document.getElementById('option2').addEventListener('click', function() {
    chrome.runtime.sendMessage({ 
      action: "update",
    });
  });
  
  document.getElementById('option3').addEventListener('click', function() {
    chrome.runtime.sendMessage({ 
       action: "request",
    });
  });
});
