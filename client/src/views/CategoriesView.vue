<script setup>
import { ref, computed, onMounted } from 'vue'
import { categorySchema } from '../validators/categorySchema'

const categories = ref([])
const message = ref('')
const open = ref(new Set())
const editingId = ref(null)
const name = ref('')
const parentId = ref(null)
const errors = ref({})
const nameEl = ref(null)

const byName = (a, b) => a.name.localeCompare(b.name)

const loadCategories = async () => {
  try {
    const res = await fetch('/api/categories')
    categories.value = await res.json()
  } catch (error) {
    message.value = 'Loading failed'
  }
}

onMounted(loadCategories)

/* Tree helpers */
const byId = computed(() => new Map(categories.value.map((c) => [c.id, c])))

const kids = computed(() => {
  const map = new Map()
  for (const c of [...categories.value].sort(byName)) {
    const key = byId.value.has(c.parent_id) ? c.parent_id : null
    map.set(key, [...(map.get(key) || []), c])
  }
  return map
})

const descendants = (id) =>
  (kids.value.get(id) || []).flatMap((c) => [c.id, ...descendants(c.id)])

const pathOf = (id) => {
  const c = byId.value.get(id)
  if (!c) return ''
  const up = pathOf(c.parent_id)
  return up ? `${up} › ${c.name}` : c.name
}

const rows = computed(() => {
  const out = []
  const walk = (pid, depth) => {
    for (const c of kids.value.get(pid) || []) {
      const n = (kids.value.get(c.id) || []).length
      out.push({ c, depth, n })
      if (n && open.value.has(c.id)) walk(c.id, depth + 1)
    }
  }
  walk(null, 0)
  return out
})

const options = computed(() => {
  const id = editingId.value
  const skip = id ? [id, ...descendants(id)] : []
  const out = []
  const walk = (pid) => {
    for (const c of kids.value.get(pid) || []) {
      if (skip.includes(c.id)) continue
      out.push({ id: c.id, label: pathOf(c.id) })
      walk(c.id)
    }
  }
  walk(null)
  return out
})

const toggle = (id) => {
  const s = new Set(open.value)
  s.delete(id) || s.add(id)
  open.value = s
}

/* Form */
const validate = () => {
  const result = categorySchema.safeParse({
    name: name.value,
    parent_id: parentId.value
  })

  if (result.success) {
    errors.value = {}
    return result.data
  }

  const fieldErrors = {}
  for (const issue of result.error.issues) {
    const key = issue.path[0]
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message
  }
  errors.value = fieldErrors
  return null
}

const resetForm = () => {
  editingId.value = null
  name.value = ''
  parentId.value = null
  errors.value = {}
}

const focusForm = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
  nameEl.value?.focus()
}

const saveCategory = async () => {
  message.value = ''

  const payload = validate()
  if (!payload) return

  const id = editingId.value
  const url = id ? `/api/categories/${id}` : '/api/categories'

  try {
    const res = await fetch(url, {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    const data = await res.json()

    if (!res.ok) {
      if (data.fields) errors.value = data.fields
      throw new Error(data.error || 'Save failed')
    }

    await loadCategories()
    const pid = payload.parent_id
    if (pid) open.value = new Set(open.value).add(pid)
    message.value = `"${payload.name}" ${id ? 'updated' : 'added'}`
    resetForm()
  } catch (error) {
    message.value = error.message
  }
}

const editCategory = (category) => {
  resetForm()
  editingId.value = category.id
  name.value = category.name
  parentId.value = category.parent_id
  focusForm()
}

const addSub = (category) => {
  resetForm()
  parentId.value = category.id
  focusForm()
}

const deleteCategory = async (category) => {
  const n = descendants(category.id).length
  const extra = n ? ` It has ${n} subcategories.` : ''
  if (!confirm(`Delete "${category.name}"?${extra}`)) return

  try {
    const res = await fetch(`/api/categories/${category.id}`, {
      method: 'DELETE'
    })

    const data = await res.json()

    if (!res.ok) throw new Error(data.error || 'Delete failed')

    await loadCategories()
    if (editingId.value === category.id) resetForm()
    message.value = `"${category.name}" deleted`
  } catch (error) {
    message.value = error.message
  }
}
</script>

<template>
  <section class="shelves-view">
    <header class="page-header">
      <div>
        <h1>Manage Categories</h1>
        <p class="p">Add, edit, or delete categories.</p>
      </div>
      <span class="count-badge">{{ categories.length }} categories</span>
    </header>

    <p v-if="message" class="notice">{{ message }}</p>

    <form class="shelf-form" novalidate @submit.prevent="saveCategory">
      <div class="field-group">
        <label for="name">Category Name</label>
        <input
          id="name" ref="nameEl" v-model="name" type="text"
          placeholder="Enter category name" maxlength="20"
          :aria-invalid="!!errors.name" aria-describedby="name-error"
        />
        <p v-if="errors.name" id="name-error" class="field-error">
          {{ errors.name }}
        </p>
      </div>

      <div class="field-group">
        <label for="parent-select">Parent Category</label>
        <select id="parent-select" v-model="parentId">
          <option :value="null">None</option>
          <option v-for="o in options" :key="o.id" :value="o.id">
            {{ o.label }}
          </option>
        </select>
      </div>

      <button class="primary-button" type="submit">
        {{ editingId ? 'Update' : 'Add' }}
      </button>
      <button
        v-if="editingId" class="secondary-button" type="button"
        @click="resetForm"
      >
        Cancel
      </button>
    </form>

    <div class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="!rows.length">
            <td colspan="2" class="empty">No categories yet.</td>
          </tr>
          <tr
            v-for="{ c, depth, n } in rows" :key="c.id"
            :class="{ sub: depth > 0, deep: depth > 1 }"
          >
            <td>
              <div class="cell" :style="{ paddingLeft: `${depth * 24}px` }">
                <button
                  v-if="n" class="chevron" :class="{ open: open.has(c.id) }"
                  :aria-expanded="open.has(c.id)"
                  :aria-label="`Toggle ${c.name}`" @click="toggle(c.id)"
                >
                  ▸
                </button>
                <span v-else class="chevron spacer"></span>
                {{ c.name }}
                <small v-if="n">{{ n }} sub</small>
              </div>
            </td>
            <td class="actions">
              <button class="btn-sub" @click="addSub(c)">
                Add subcategory
              </button>
              <button class="secondary-button" @click="editCategory(c)">
                Edit
              </button>
              <button class="danger-button" @click="deleteCategory(c)">
                Delete
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.shelf-form {
  display: flex;
  align-items: flex-end;
  gap: var(--spacing-md, 1rem);
  margin-bottom: var(--spacing-lg, 1.5rem);
  flex-wrap: wrap;
}

.field-group {
  display: flex;
  flex: 1 1 220px;
  flex-direction: column;
  gap: var(--spacing-sm, 0.5rem);
}

select {
  padding: 0.5rem;
  height: 42px;
  border-radius: var(--radius, 4px);
  border: 1px solid var(--border-color, #ccc);
  background: white;
}

.shelf-form button {
  padding: 0.6rem 1.2rem;
  height: 42px;
}

.notice {
  margin-bottom: var(--spacing-md, 1rem);
  padding: 0.75rem var(--spacing-md, 1rem);
  border-radius: var(--radius, 8px);
  background: #fff5df;
  color: #845d14;
  font-weight: 500;
  font-size: 0.95rem;
}

input[aria-invalid='true'] {
  border-color: var(--danger);
}

tr.sub td {
  background: #f1f7f4;
}

tr.sub td:first-child {
  box-shadow: inset 3px 0 0 var(--primary, #2f855a);
}

tr.deep td {
  background: #e6f1ec;
}

.cell {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.cell small {
  color: #667085;
}

.chevron {
  color: #344054;
  font-size: 1rem;
  line-height: 1;
  cursor: pointer;
  transition: transform 0.5s, background 0.5s;
}

.chevron.open {
  transform: rotate(90deg);
}

.actions {
  display: flex;
  gap: var(--spacing-sm, 0.5rem);
  justify-content: flex-end;
}

.empty {
  padding: 2rem;
  text-align: center;
  color: #667085;
}
</style>