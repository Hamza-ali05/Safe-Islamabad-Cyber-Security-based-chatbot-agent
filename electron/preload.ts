import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('safeIsb', {
  isElectron: true,
  getBackendInfo: () => ipcRenderer.invoke('backend:info'),
  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (s: unknown) => ipcRenderer.invoke('settings:save', s),
  openExternal: (url: string) => ipcRenderer.invoke('shell:openExternal', url),
  setAnthropicKey: (key: string) => ipcRenderer.invoke('secrets:setAnthropic', key),
  getAnthropicKey: () => ipcRenderer.invoke('secrets:getAnthropic'),
  clearAnthropicKey: () => ipcRenderer.invoke('secrets:clearAnthropic'),
  quickExitMinimize: () => ipcRenderer.invoke('window:quickExit'),
  importContacts: () => ipcRenderer.invoke('contacts:import'),
  deleteAllData: () => ipcRenderer.invoke('data:deleteAll'),
})
