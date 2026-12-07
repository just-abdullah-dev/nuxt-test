<script setup lang="ts">
const { data, error, refresh } = await useFetch('/api/notes')

const author = ref('')
const note = ref('')
const pending = ref(false)
const formError = ref('')

async function save() {
  formError.value = ''
  pending.value = true
  try {
    await $fetch('/api/notes', {
      method: 'POST',
      body: { author: author.value, body: note.value },
    })
    author.value = ''
    note.value = ''
    await refresh()
  }
  catch {
    formError.value = 'Write a name and a note, then try again.'
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <a class="skip" href="#records">Skip to records</a>
  <p class="credit">By <em>Abdullah Rahim Awan of Dheri Ghora Haider Karar.</em></p>
  <div class="shell">
    <aside class="rail">
      <p class="rail-mark">Salt Index</p>
      <nav aria-label="Pages">
        <NuxtLink to="/">IN</NuxtLink>
        <NuxtLink to="/db">DB</NuxtLink>
      </nav>
    </aside>

    <main class="db-page">
      <section id="records" aria-labelledby="db-title">
        <p class="kicker">PostgreSQL</p>
        <h1 id="db-title">A database in the container.</h1>
        <p class="lede">
          The image starts PostgreSQL, creates the database on first boot, and keeps it on the next boot. New migration files are applied without wiping existing rows.
        </p>
        <p v-if="data" class="section-label">
          {{ data.database }} · {{ data.migrations.join(', ') }}
        </p>
        <p v-if="error" class="form-error" role="alert">The database did not open.</p>

        <ol v-if="data" class="sound-list">
          <li v-for="row in data.notes" :key="row.id" class="sound db-row">
            <strong>#{{ row.id }}</strong>
            <time>{{ row.source }}</time>
            <p><span class="db-author">{{ row.author }}.</span> {{ row.body }}</p>
          </li>
        </ol>
      </section>

      <form class="db-form" @submit.prevent="save">
        <label>
          Name
          <input v-model="author" name="author" maxlength="80" required autocomplete="name">
        </label>
        <label>
          Note
          <input v-model="note" name="note" maxlength="280" required>
        </label>
        <button class="desk-button" type="submit" :disabled="pending">
          {{ pending ? 'Saving' : 'Save to database' }}
        </button>
        <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
      </form>
    </main>
  </div>
</template>
