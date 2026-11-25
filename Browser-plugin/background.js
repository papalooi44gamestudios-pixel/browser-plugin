const isFirefox = typeof browser !== 'undefined';
const runtime = isFirefox ? browser.runtime : chrome.runtime;

runtime.onInstalled.addListener(() => {
  console.log('Bloat ByeBye installed and ready.');
});

runtime.onStartup && runtime.onStartup.addListener(() => {
  console.log('Bloat ByeBye background startup.');
});
