console.log('content-script loaded.');

window.postMessage({ type: 'FROM_CONTENT', text: 'Something message here' }, '*');
