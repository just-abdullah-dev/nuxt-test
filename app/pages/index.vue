<script setup lang="ts">
const deskOpen = ref(false)

const soundings = [
  {
    code: '01',
    time: '04:12',
    text: 'The pier is shorter than the map that still sells it.',
  },
  {
    code: '02',
    time: '11:40',
    text: 'Windows on Harbour Street face a road that is now water.',
  },
  {
    code: '03',
    time: '19:05',
    text: 'A bell still rings for a channel that no longer exists.',
  },
]
</script>

<template>
  <a class="skip" href="#opening">Skip to content</a>
  <p class="credit">By <em>Abdullah Rahim Awan of Dheri Ghora Haider Karar.</em></p>
  <div class="shell">
    <aside class="rail">
      <p class="rail-mark">Salt Index</p>
      <nav aria-label="Page sections">
        <a href="#opening">01</a>
        <a href="#soundings">02</a>
        <a href="#desk">03</a>
        <NuxtLink to="/db">DB</NuxtLink>
      </nav>
    </aside>

    <main>
      <section id="opening" class="opening" aria-labelledby="opening-title">
        <div class="ring" aria-hidden="true" />
        <p class="kicker">Vol. 07 · Night edition</p>
        <h1 id="opening-title">
          The tide kept<br>
          a copy of<br>
          <em>the city.</em>
        </h1>
        <p class="lede">
          Salt Index is a one-room archive. We write down shorelines after they leave, and we keep the maps that were already wrong.
        </p>
        <p class="watermark" aria-hidden="true">SALT</p>
      </section>

      <section id="soundings" class="soundings" aria-labelledby="soundings-title">
        <p id="soundings-title" class="section-label">Three soundings</p>
        <ol class="sound-list">
          <li
            v-for="(item, index) in soundings"
            :key="item.code"
            class="sound"
            :style="{ '--step': index }"
          >
            <strong>{{ item.code }}</strong>
            <time :datetime="item.time">{{ item.time }}</time>
            <p>{{ item.text }}</p>
          </li>
        </ol>
      </section>

      <div class="desk-wrap">
        <section id="desk" class="desk" aria-labelledby="desk-title">
          <div>
            <p class="section-label">The night desk</p>
            <h2 id="desk-title">Bring a map that is wrong.</h2>
          </div>
          <div class="desk-side">
            <button
              class="desk-button"
              type="button"
              :aria-expanded="deskOpen"
              aria-controls="desk-note"
              @click="deskOpen = !deskOpen"
            >
              {{ deskOpen ? 'Close the desk' : 'Open the night book' }}
            </button>
            <p id="desk-note" class="stamp-line" :hidden="!deskOpen">
              Desk is open until the next low tide. Leave the map. Take the correction.
            </p>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>
