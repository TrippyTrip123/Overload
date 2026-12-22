// Marks the version that runs on its own and keeps it available offline.
window.OVERLOAD_STANDALONE=true;
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
navigator.storage?.persist?.().catch(()=>{});
