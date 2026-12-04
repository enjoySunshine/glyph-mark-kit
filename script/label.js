const Module = require("module")
const path = require("path")

const root = path.resolve(__dirname, "..")
const mapped = {
  "@jscad/modeling": path.join(root, "packages/modeling"),
  "@jscad/array-utils": path.join(root, "packages/utils/array-utils"),
  "@jscad/io-utils": path.join(root, "packages/io/io-utils"),
  saxes: path.join(__dirname, "node_modules/saxes")
}
const resolveFilename = Module._resolveFilename
Module._resolveFilename = function (request, parent, isMain, options) {
  if (Object.prototype.hasOwnProperty.call(mapped, request)) {
    return resolveFilename.call(this, mapped[request], parent, isMain, options)
  }
  return resolveFilename.call(this, request, parent, isMain, options)
}

const modeling = require("../packages/modeling")
const deserializerPath = require.resolve("../packages/io/svg-deserializer/src/index.js")

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg">${body}</svg>`

const read = (name, body) => {
  delete require.cache[deserializerPath]
  const deserializer = require(deserializerPath)
  try {
    const loaded = deserializer.deserialize({ output: "geometry", target: "geom2", addMetadata: false }, svg(body))
    const list = (Array.isArray(loaded) ? loaded : [loaded]).filter(Boolean)
    if (!list.length) {
      console.log(name, "ERR")
      return
    }
    let area = 0
    const min = [Infinity, Infinity, Infinity]
    const max = [-Infinity, -Infinity, -Infinity]
    for (const shape of list) {
      area += modeling.measurements.measureArea(shape)
      const bounds = modeling.measurements.measureBoundingBox(shape)
      for (let i = 0; i < 3; i++) {
        min[i] = Math.min(min[i], bounds[0][i])
        max[i] = Math.max(max[i], bounds[1][i])
      }
    }
    console.log(name, area, JSON.stringify([min, max]))
  } catch (e) {
    console.log(name, "ERR")
  }
}

read("色块", `<rect x="0" y="0" width="10" height="4"/>`)
read("单字", `<text x="0" y="0" font-size="10">A</text>`)
read("双字", `<text x="0" y="0" font-size="10">AB</text>`)
read("下移", `<text x="0" y="10" font-size="10">A</text>`)
read("大字", `<text x="20" y="0" font-size="20">A</text>`)
