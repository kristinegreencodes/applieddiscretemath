// Gives the study app the same TTS bridge it uses on Android (window.AndroidTTS).
// If no speech engine is installed, the bridge is left out and the app falls
// back to the built-in browser speech.
const { contextBridge, ipcRenderer } = require('electron');
if (ipcRenderer.sendSync('tts-ready')) {
  contextBridge.exposeInMainWorld('AndroidTTS', {
    isReady: () => true,
    speak: (text, rate) => ipcRenderer.send('tts-speak', String(text), Number(rate)),
    stop: () => ipcRenderer.send('tts-stop'),
    voices: () => '[]',
    setVoice: () => {},
  });
}
contextBridge.exposeInMainWorld('DESKTOP', true);
