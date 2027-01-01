<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { Music, LayoutGrid, Volume2, VolumeX, RotateCcw, ChevronLeft, ChevronRight, Puzzle, Lightbulb, X, Star, Check, ArrowRight } from '@lucide/vue'
import { animals, animalSheet, completeMessage, mix, paths } from './puzzle'
import PlayLimit from './PlayLimit.vue'
import { createGameAudio } from './audio'
import Tile from './Tile.vue'
import Landscape from './Landscape.vue'

const storage = 'animal-puzzle-v1'
let saved
try { saved = JSON.parse(localStorage.getItem(storage)) } catch {}
const level = ref(saved?.level ?? 0)
const sound = ref(saved?.sound ?? true)
const music = ref(saved?.music ?? sound.value)
const audio = createGameAudio()
const limitKey = 'animal-puzzle-round'
const completed = ref(0)
const locked = computed(() => completed.value >= 2)
// Existing saves contain only the levels available when they were written.
const records = ref(animals.map((_, i) => saved?.records?.[i] ?? { placed: [], won: false }))
const current = computed(() => records.value[level.value])
const placed = computed(() => current.value.placed)
const order = ref(mix())
const board = ref()
const dialog = ref('')
const pageSize = 10
const levelPage = ref(0)
const pages = Array.from({length: Math.ceil(animals.length / pageSize)}, (_, page) => {
  const start = page * pageSize
  const end = Math.min(start + pageSize, animals.length)
  return {
    label: (start + 1) + '–' + end,
    indices: Array.from({length: end - start}, (_, i) => start + i)
  }
})
const selected = ref(null)
const hint = ref(null)
const drag = ref(null)
const hover = ref(null)
let timer, clearHint, finish
watch([level, music, sound, locked], () => {
  audio.configure(music.value && !locked.value ? level.value + 1 : null, sound.value)
}, { immediate: true, flush: 'sync' })
watch([level, sound, music, records], () => {
  try { localStorage.setItem(storage, JSON.stringify({level: level.value, sound: sound.value, music: music.value, records: records.value})) } catch {}
}, {deep: true})

function toggleSound() {
  sound.value = !sound.value
  audio.activate()
  audio.play('tap')
}
function toggleMusic() {
  music.value = !music.value
  audio.activate()
}

function saveRound(count) {
  completed.value = count
  try { localStorage.setItem(limitKey, String(count)) } catch {}
}
function syncRound() {
  try { completed.value = Number(localStorage.getItem(limitKey)) } catch {}
  if (locked.value) open('limit')
  else if (dialog.value === 'limit') open('')
}
function onStorage(event) {
  if (event.key === limitKey) syncRound()
}
function unlock() {
  const next = (level.value + 1) % animals.length
  level.value = next
  saveRound(0)
  go(next)
}

function resetTimer() {
  clearTimeout(timer)
  clearTimeout(clearHint)
  hint.value = null
  if (!dialog.value && !drag.value && placed.value.length < 9) timer = setTimeout(() => showHint(false), 5000)
}
function showHint(manual = true) {
  if (locked.value || dialog.value || placed.value.length === 9) return
  if (manual) audio.play('hint')
  resetTimer()
  hint.value = selected.value ?? order.value.find(i => !placed.value.includes(i))
  clearHint = setTimeout(() => hint.value = null, manual ? 4000 : 2700)
}
function open(name) {
  if (locked.value && name !== 'limit') return
  if (name === 'levels' || name === 'reset' || (!name && dialog.value)) audio.play('tap')
  if (name === 'levels') levelPage.value = Math.floor(level.value / pageSize)
  dialog.value = name
  drag.value = hover.value = null
  resetTimer()
}
function go(index, restart = false) {
  if (locked.value) return
  clearTimeout(finish)
  level.value = (index + animals.length) % animals.length
  if (restart || placed.value.length === 9) current.value.placed = []
  selected.value = null
  order.value = mix()
  if (!dialog.value) audio.play('tap')
  open('')
}
function choose(i) {
  if (locked.value) return
  selected.value = selected.value === i ? null : i
  audio.play('pick')
  resetTimer()
}
function place(i) {
  if (locked.value) return
  if (selected.value !== i || placed.value.includes(i)) {
    if (selected.value !== null) {
      audio.play('oops')
      showHint(false)
    }
    return
  }
  placed.value.push(i)
  selected.value = null
  audio.play('fit')
  resetTimer()
  if (placed.value.length === 9) {
    current.value.won = true
    saveRound(completed.value + 1)
    audio.play('win')
    finish = setTimeout(() => open(locked.value ? 'limit' : 'win'), 850)
  }
}
function start(e, i) {
  if (locked.value || drag.value || !e.isPrimary || e.button !== 0) return
  e.currentTarget.setPointerCapture(e.pointerId)
  drag.value = { pointer:e.pointerId, i, startX:e.clientX, startY:e.clientY, moving:false }
  resetTimer()
}
function move(e) {
  const d = drag.value
  if (!d || d.pointer !== e.pointerId) return
  if (!d.moving && Math.hypot(e.clientX-d.startX, e.clientY-d.startY) < 6) return
  if (!d.moving) audio.play('pick')
  d.moving = true
  const rect = board.value.getBoundingClientRect()
  const size = rect.width / 3
  d.x = e.clientX
  d.y = e.clientY
  d.size = size
  const dx = (d.x - rect.left) / size - (d.i % 3 + .5)
  const dy = (d.y - rect.top) / size - (Math.floor(d.i / 3) + .5)
  hover.value = Math.max(Math.abs(dx), Math.abs(dy)) < .68 ? d.i : null
}
function release(e) {
  if (drag.value?.pointer !== e.pointerId) return
  move(e)
  const {i,moving} = drag.value
  drag.value = null
  if (!moving) choose(i)
  else {
    selected.value = i
    place(hover.value)
    hover.value = null
  }
}
function cancel() {
  drag.value = hover.value = null
  resetTimer()
}
function escape(e) {
  if (!locked.value && e.key === 'Escape') {
    selected.value = null
    open('')
  }
}
onMounted(() => {
  window.addEventListener('keydown', escape)
  window.addEventListener('storage', onStorage)
  window.addEventListener('pageshow', syncRound)
  syncRound()
  if (locked.value) return
  if (placed.value.length === 9) open('win')
  else resetTimer()
})
onUnmounted(() => {
  window.removeEventListener('keydown', escape)
  clearTimeout(timer)
  clearTimeout(clearHint)
  clearTimeout(finish)
  window.removeEventListener('storage', onStorage)
  window.removeEventListener('pageshow', syncRound)
  audio.dispose()
})
</script>

<template>
  <Landscape />
  <header :inert="!!dialog || locked">
    <h1 aria-label="動物拼拼樂"><img src="/paw.svg" alt=""><span v-for="(c,i) in '動物拼拼樂'" :key="i" :data-char="c" :style="{color:['#ff7950','#ffae22','#58c17a','#329fe6','#ff778c'][i]}">{{ c }}</span></h1>
    <nav>
      <button aria-label="選擇關卡" @click="open('levels')"><LayoutGrid /></button>
      <button :aria-label="sound?'關閉音效':'開啟音效'" :title="sound?'關閉音效':'開啟音效'" @click="toggleSound"><Volume2 v-if="sound"/><VolumeX v-else/></button>
      <button class="music" :class="{muted:!music}" :aria-label="music?'關閉音樂':'開啟音樂'" :title="music?'關閉音樂':'開啟音樂'" @click="toggleMusic"><Music/></button>
      <button aria-label="重新開始" @click="open('reset')"><RotateCcw /></button>
    </nav>
  </header>
  <main :inert="!!dialog || locked">
    <section class="level">
      <button aria-label="上一關" @click="go(level-1)"><ChevronLeft /></button>
      <h2><b>第 {{level+1}} 關</b>{{ animals[level] }}</h2>
      <button aria-label="下一關" @click="go(level+1)"><ChevronRight /></button>
    </section>
    <div class="play">
      <section class="frame">
        <div class="boardGrid" ref="board" :class="{complete:placed.length===9}">
          <button v-for="(_,i) in paths" :key="i" :aria-label="'位置 '+(i+1)" :class="{placed:placed.includes(i),target:hint===i || hover===i}" @click="place(i)">
            <Tile :id-number="i" mode="board" :level="level"/>
          </button>
        </div>
      </section>
      <section class="tray">
        <div v-for="i in order" :key="i" class="cell">
          <button v-if="!placed.includes(i)" :aria-label="'拼圖 '+(i+1)" :aria-pressed="selected===i"
            :class="{wiggle:hint===i, chosen:selected===i, hiddenPiece:drag?.moving && drag.i===i}"
            @touchstart.prevent @pointerdown="start($event,i)" @pointermove="move" @pointerup="release" @pointercancel="cancel"
            @click="$event.detail===0 && choose(i)">
            <Tile :id-number="i" mode="loose" :level="level"/>
          </button>
          <Check v-else class="check"/>
        </div>
      </section>
    </div>
    <footer>
      <div class="progress" aria-live="polite">
        <Puzzle/><div class="meter"><i v-for="i in 9" :key="i" :class="{filled:i<=placed.length}"></i></div>
        <strong>{{ placed.length }} / 9</strong>
      </div>
      <button class="gold" @click="showHint()" :disabled="placed.length===9"><Lightbulb/>提示</button>
    </footer>
  </main>
  <div v-if="drag?.moving" class="drag" :style="{left:drag.x+'px',top:drag.y+'px',width:drag.size+'px'}">
    <Tile :id-number="drag.i" mode="flying" :level="level"/>
  </div>
  <div v-if="dialog" class="overlay" @click.self="open('')">
    <section class="modal" :class="{picker:dialog==='levels'}" role="dialog" aria-modal="true">
      <PlayLimit v-if="locked" :all-won="records.every(r=>r.won)" @unlock="unlock" />
      <template v-else>
        <button class="close" aria-label="關閉" @click="open('')"><X/></button>
        <template v-if="dialog==='levels'">
          <h2>選擇關卡</h2>
          <div class="ranges" role="group" aria-label="關卡範圍">
            <button v-for="(page, index) in pages" :key="page.label"
              :aria-pressed="levelPage === index" @click="levelPage = index; audio.play('tap')">
              {{page.label}}
            </button>
          </div>
          <div class="levels">
            <button v-for="i in pages[levelPage].indices" :key="i" :class="{active:i===level}" @click="go(i)">
              <span class="thumb" :style="{backgroundImage:'url('+animalSheet(i)+')',backgroundPosition:(i%2)*100+'% '+(Math.floor(i/2)%2)*100+'%'}"></span>
              {{i+1}}. {{animals[i]}}<Star v-if="records[i].won"/>
            </button>
          </div>
        </template>
        <template v-else-if="dialog==='reset'">
          <h2>這一關要重新拼嗎？</h2>
          <div class="actions"><button @click="open('')">繼續拼</button><button class="gold" @click="go(level,true)">重新開始</button></div>
        </template>
        <template v-else>
          <div class="stars"><Star/><Star/><Star/></div>
          <h2>{{ records.every(r=>r.won) ? completeMessage : '好棒！拼好了！' }}</h2>
          <div class="actions"><button @click="go(level,true)"><RotateCcw/>再玩一次</button>
            <button class="gold" @click="go(level+1)">{{level===animals.length-1?'第一關':'下一關'}}<ArrowRight/></button></div>
        </template>
      </template>
    </section>
  </div>
</template>
