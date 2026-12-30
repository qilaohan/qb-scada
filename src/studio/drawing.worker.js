import { compileDrawing } from './drawingProgram.js'

self.onmessage = ({ data }) => {
  try {
    self.postMessage({ component: compileDrawing(data) })
  } catch (e) {
    self.postMessage({ error: String(e.message).slice(0, 300) })
  }
}
