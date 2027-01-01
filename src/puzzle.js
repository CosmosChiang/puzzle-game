import { Shape } from 'three'

export const animals = [
  '小獅子', '小兔子', '小熊貓', '小象', '小狗', '小鴨', '小貓', '小熊', '小綿羊', '小企鵝',
  '小狐狸', '小青蛙', '長頸鹿', '小猴子', '小河馬', '小斑馬', '貓頭鷹', '小豬', '小烏龜', '小老虎',
  '無尾熊', '小松鼠', '小浣熊', '小鹿', '小刺蝟', '樹懶', '河狸', '袋鼠', '水獺', '小海豹',
  '海豚', '小鯨魚', '小丑魚', '小章魚', '螃蟹', '海馬', '小鯊魚', '魟魚', '海星', '水母',
  '小雞', '小乳牛', '小馬', '小山羊', '鸚鵡', '孔雀', '蜜蜂', '蝴蝶', '瓢蟲', '蝸牛',
]

export const completeMessage = '五十關都完成了！'
export const animalSheet = level => './animals' + Math.floor(level / 4) + '.webp'

// Each edge is traced clockwise. Adjacent pieces share the same curve in reverse.
function piecePath(index) {
  const x = index % 3, y = Math.floor(index / 3)
  const shape = new Shape()
  shape.moveTo(0, 0)
  const sign = (x + y) % 2 ? -1 : 1
  const edges = [y && sign, x < 2 && -sign, y < 2 && sign, x && -sign]
  const corners = [[0, 0], [100, 0], [100, 100], [0, 100]]
  corners.forEach(([a, b], i) => {
    const [u, v] = corners[(i + 1) % 4]
    const dx = (u - a) / 100, dy = (v - b) / 100
    const point = (t, h) => [a + t * dx + h * edges[i] * dy, b + t * dy - h * edges[i] * dx]
    if (edges[i]) {
      shape.lineTo(...point(35, 0))
      shape.bezierCurveTo(...point(48, 0), ...point(37, 8), ...point(37, 15))
      shape.bezierCurveTo(...point(37, 31), ...point(63, 31), ...point(63, 15))
      shape.bezierCurveTo(...point(63, 8), ...point(52, 0), ...point(65, 0))
    }
    shape.lineTo(u, v)
  })
  const shift = (a, b) => (Math.max(0,a) - Math.max(0,b)) * 13.5
  const offset = 'translate(' + shift(edges[3], edges[1]) + '%, ' + shift(edges[0], edges[2]) + '%)'
  const path = 'M' + shape.getPoints(16).map(p => p.toArray().map(n => +n.toFixed(2)).join(',')).join(' ') + 'Z'
  return { path, offset }
}
export const paths = Array.from({length: 9}, (_, i) => piecePath(i))

export function mix() {
  const order = paths.map((_, i) => i)
  for (let i = 8; i > 0; i--) {
    const j = Math.floor(Math.random() * i)
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}
