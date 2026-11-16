<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import api from '../api'
import { productSchema } from '../validators/productSchema'
import { getErrorMessage, getFieldErrors, logError } from '../errorMessages'

const shelves = ref([])
const products = ref([])
const categories = ref([])
const fieldErrors = ref({})

const validateForm = () => {
  const result = productSchema.safeParse(form.value)
  fieldErrors.value = {}

  if (result.success) return result.data

  for (const issue of result.error.issues) {
    const field = issue.path[0]
    if (!fieldErrors.value[field]) fieldErrors.value[field] = issue.message
  }
  return null
}

const emptyForm = () => ({
  id: null,
  name: '',
  part_number: '',
  hyperlink: '',
  manufacturer: '',
  category_id: '',
  shelf_id: '',
  quantity: ''
})

const form = ref(emptyForm())
const selectedLocation = ref('')
const isEditing = ref(false)
const saving = ref(false)
const searchText = ref('')
const filterCategory = ref('')
const templateSource = ref('')

const toast = ref({ visible: false, text: '', type: 'success' })
let toastTimer = null
const showToast = (text, type = 'success') => {
  toast.value = { visible: true, text, type }
  clearTimeout(toastTimer)
  // Virheviesti saa näkyä pidempään, jotta syyn ehtii lukea
  toastTimer = setTimeout(() => (toast.value.visible = false), type === 'error' ? 7000 : 3500)
}

const loadShelves = async () => {
  const res = await api.get('/shelves')
  shelves.value = res.data
}

const loadProducts = async () => {
  const res = await api.get('/products')
  products.value = res.data
}

// Päivittää listan tallennuksen/poiston jälkeen. Palauttaa false, jos päivitys epäonnistui
// (ei heitä virhettä), jolloin onnistunutta toimintoa ei raportoida virheeksi.
const refreshProducts = async () => {
  try {
    await loadProducts()
    return true
  } catch (error) {
    logError('Refreshing products failed', error)
    return false
  }
}

const loadCategories = async () => {
  const res = await api.get('/categories')
  categories.value = res.data
}

const uniqueLocations = computed(() => {
  return [...new Set(shelves.value.map((shelf) => shelf.location))]
})

const filteredShelves = computed(() => {
  return shelves.value.filter((shelf) => shelf.location === selectedLocation.value)
})

const categoryOptions = computed(() => {
  const parents = categories.value.filter((category) => category.parent_id === null)
  const result = []

  parents.forEach((parent) => {
    result.push({ ...parent, displayName: parent.name })

    categories.value
      .filter((category) => category.parent_id === parent.id)
      .forEach((child) => {
        result.push({ ...child, displayName: `- ${child.name}` })
      })
  })

  return result
})

const filterCategoryIds = computed(() => {
  if (!filterCategory.value) return null

  const ids = new Set([Number(filterCategory.value)])
  let added = true

  while (added) {
    added = false
    for (const c of categories.value) {
      if (c.parent_id !== null && ids.has(Number(c.parent_id)) && !ids.has(Number(c.id))) {
        ids.add(Number(c.id))
        added = true
      }
    }
  }

  return ids
})

const filteredProducts = computed(() => {
  let result = products.value

  if (filterCategoryIds.value) {
    result = result.filter((p) => filterCategoryIds.value.has(Number(p.category_id)))
  }

  const terms = searchText.value.toLowerCase().trim().split(/\s+/).filter(Boolean)

  if (terms.length) {
    result = result.filter((p) => {
      const haystack = [
        p.id,
        p.name,
        p.part_number,
        p.manufacturer,
        p.hyperlink,
        getCategoryName(p.category_id),
        getShelfLabel(p),
        p.quantity
      ]
        .map((v) => String(v ?? '').toLowerCase())
        .join(' ')

      return terms.every((t) => haystack.includes(t))
    })
  }

  return result
})

const clearFilters = () => {
  searchText.value = ''
  filterCategory.value = ''
}

onMounted(async () => {
  try {
    await Promise.all([loadShelves(), loadProducts(), loadCategories()])
  } catch (error) {
    logError('Loading data failed', error)
    showToast(getErrorMessage(error, 'Could not load the data'), 'error')
  }
})

onBeforeUnmount(() => clearTimeout(toastTimer))

const resetForm = () => {
  form.value = emptyForm()
  selectedLocation.value = ''
  isEditing.value = false
  templateSource.value = ''
  fieldErrors.value = {}
}

const saveProduct = async () => {
  if (saving.value) return

  const payload = validateForm()
  if (!payload) return

  saving.value = true
  const wasEditing = isEditing.value

  try {
    if (wasEditing) {
      await api.put(`/products/${form.value.id}`, payload)
    } else {
      await api.post('/products', payload)
    }

    // Tallennus onnistui. Jos listan päivitys epäonnistuu, siitä kerrotaan erikseen
    const refreshed = await refreshProducts()
    resetForm()
    if (refreshed) {
      showToast(wasEditing ? 'Product updated successfully' : 'Product added')
    } else {
      showToast('The product was saved, but the list could not be refreshed. Please reload the page.', 'error')
    }
  } catch (error) {
    logError('Saving product failed', error)
    fieldErrors.value = getFieldErrors(error)
    showToast(
      getErrorMessage(error, wasEditing ? 'Could not update the product' : 'Could not add the product'),
      'error'
    )
  } finally {
    saving.value = false
  }
}

// Täyttää lomakkeen tuotteen tiedoilla (yhteinen pohja muokkaukselle ja kopioinnille)
const fillFormFrom = (product, { keepId }) => {
  const shelfProduct = product.ShelfProducts?.[0]
  const shelfId = shelfProduct?.shelf_id ?? product.shelf_id
  fieldErrors.value = {}

  form.value = {
    id: keepId ? product.id : null,
    name: product.name ?? '',
    part_number: product.part_number ?? '',
    hyperlink: product.hyperlink ?? '',
    manufacturer: product.manufacturer ?? '',
    category_id: product.category_id ?? '',
    shelf_id: shelfId ?? '',
    quantity: product.quantity ?? ''
  }

  const shelf = shelves.value.find((s) => Number(s.id) === Number(shelfId))
  selectedLocation.value = shelf ? shelf.location : ''
}

const editProduct = (product) => {
  fillFormFrom(product, { keepId: true })
  templateSource.value = ''
  isEditing.value = true
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Uusi tuote pohjana olemassa oleva tuote: kaikki kentät valmiiksi, id tyhjä
const copyProduct = async (product) => {
  fillFormFrom(product, { keepId: false })
  isEditing.value = false
  templateSource.value = product.name
  window.scrollTo({ top: 0, behavior: 'smooth' })

  await nextTick()
  const nameInput = document.getElementById('name')
  nameInput?.focus()
  nameInput?.select()
}

// Edit-lomakkeelta: käyttää lomakkeen nykyisiä arvoja pohjana uudelle tuotteelle.
// Tallentamattomat muutokset säilyvät, id tyhjennetään, joten tallennus luo uuden tuotteen.
const cloneFromForm = async () => {
  templateSource.value = form.value.name
  form.value = { ...form.value, id: null }
  isEditing.value = false
  fieldErrors.value = {}
  showToast('Product cloned. Change the details and press "Add product".')

  await nextTick()
  const nameInput = document.getElementById('name')
  nameInput?.focus()
  nameInput?.select()
}

const loanText = (count) => `${count} loan${Number(count) === 1 ? '' : 's'}`

// Backend palauttaa jokaiselle tuotteelle loanCount-kentän (lainarivien määrä)
const isLinkedToLoans = (product) => Number(product.loanCount) > 0

const deleteProduct = async (product) => {
  // Estetään pyyntö etukäteen, jolloin selaimen konsoliin ei tule virhettä
  if (isLinkedToLoans(product)) {
    showToast(
      `"${product.name}" is linked to ${loanText(product.loanCount)} and cannot be deleted.`,
      'error'
    )
    return
  }

  if (!window.confirm('Are you sure you want to delete this product?')) return

  try {
    await api.delete(`/products/${product.id}`)
    const refreshed = await refreshProducts()

    if (form.value.id === product.id) resetForm()
    if (refreshed) {
      showToast('Product deleted')
    } else {
      showToast('The product was deleted, but the list could not be refreshed. Please reload the page.', 'error')
    }
  } catch (error) {
    logError('Deleting product failed', error)
    showToast(getErrorMessage(error, 'Could not delete the product'), 'error')

    // Lista oli ehkä vanhentunut (joku ehti luoda lainan): päivitetään se
    if (error?.response?.status === 409) loadProducts().catch(() => {})
  }
}

const getCategoryName = (categoryId) => {
  const category = categories.value.find((c) => c.id === categoryId)
  return category ? category.name : '-'
}

const getShelfLabel = (product) => {
  const shelfProduct = product.ShelfProducts?.[0]
  const shelf =
    shelfProduct?.Shelf ??
    shelves.value.find(
      (item) => Number(item.id) === Number(shelfProduct?.shelf_id ?? product.shelf_id)
    )
  return shelf ? `${shelf.location} / ${shelf.shelf_space}` : '-'
}
</script>

<template>
  <section class="manage-products-page">
    <header class="page-header">
      <div>
        <h1>Manage Products</h1>
        <p class="p">Add new products, edit existing ones or remove products.</p>
      </div>
      <span class="count-badge">
        {{ filteredProducts.length }}<span v-if="filteredProducts.length !== products.length"> / {{ products.length }}</span>
        product<span v-if="products.length !== 1">s</span>
      </span>
    </header>

    <div class="form-card">
      <div class="card-header">
        <h2>{{ isEditing ? 'Edit product' : 'Add product' }}</h2>
      </div>

      <form @submit.prevent="saveProduct" class="form-grid" novalidate>
        <div class="form-group">
          <label for="name">Name</label>
          <input id="name" v-model="form.name" type="text" :class="{ invalid: fieldErrors.name }" />
          <p v-if="fieldErrors.name" class="field-error">{{ fieldErrors.name }}</p>
        </div>

        <div class="form-group">
          <label for="part_number">Part number</label>
          <input id="part_number" v-model="form.part_number" type="text" :class="{ invalid: fieldErrors.part_number }" />
          <p v-if="fieldErrors.part_number" class="field-error">{{ fieldErrors.part_number }}</p>
        </div>

        <div class="form-group">
          <label for="manufacturer">Manufacturer</label>
          <input id="manufacturer" v-model="form.manufacturer" type="text" :class="{ invalid: fieldErrors.manufacturer }" />
          <p v-if="fieldErrors.manufacturer" class="field-error">{{ fieldErrors.manufacturer }}</p>
        </div>

        <div class="form-group">
          <label for="hyperlink">Hyperlink</label>
          <input id="hyperlink" v-model="form.hyperlink" type="text" :class="{ invalid: fieldErrors.hyperlink }" />
          <p v-if="fieldErrors.hyperlink" class="field-error">{{ fieldErrors.hyperlink }}</p>
        </div>

        <div class="form-group">
          <label for="category_id">Category</label>
          <select id="category_id" v-model="form.category_id" :class="{ invalid: fieldErrors.category_id }">
            <option value="" disabled>Select category</option>
            <option v-for="category in categoryOptions" :key="category.id" :value="category.id">
              {{ category.displayName }}
            </option>
          </select>
          <p v-if="fieldErrors.category_id" class="field-error">{{ fieldErrors.category_id }}</p>
        </div>

        <div class="form-group">
          <label for="location">Location</label>
          <select id="location" v-model="selectedLocation" @change="form.shelf_id = ''"
                  :class="{ invalid: fieldErrors.shelf_id && !selectedLocation }">
            <option value="" disabled>Select location</option>
            <option v-for="location in uniqueLocations" :key="location" :value="location">
              {{ location }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label for="shelf_id">Shelf space</label>
          <select id="shelf_id" v-model="form.shelf_id" :class="{ invalid: fieldErrors.shelf_id }">
            <option value="" disabled>Select shelf space</option>
            <option v-for="shelf in filteredShelves" :key="shelf.id" :value="shelf.id">
              {{ shelf.shelf_space }}
            </option>
          </select>
          <p v-if="fieldErrors.shelf_id" class="field-error">{{ fieldErrors.shelf_id }}</p>
        </div>

        <div class="form-group">
          <label for="quantity">Quantity</label>
          <input id="quantity" v-model="form.quantity" type="number" min="0" step="1"
                :class="{ invalid: fieldErrors.quantity }" />
          <p v-if="fieldErrors.quantity" class="field-error">{{ fieldErrors.quantity }}</p>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" :disabled="saving">
            {{ isEditing ? 'Update product' : 'Add product' }}
          </button>

          <button
            v-if="isEditing"
            type="button"
            class="btn btn-secondary"
            title="Create a new product using the current values as a template"
            :disabled="saving"
            @click="cloneFromForm"
          >
            Clone
          </button>

          <button
            v-if="isEditing || templateSource"
            type="button"
            class="btn btn-secondary"
            @click="resetForm"
          >
            Clear
          </button>
        </div>
      </form>
    </div>

    <div class="table-card">
      <div class="card-header">
        <h2>Product list</h2>
      </div>

      <div class="filters">
        <div class="filter-group">
          <label for="filter-category">Category</label>
          <select id="filter-category" v-model="filterCategory">
            <option value="">All categories</option>
            <option v-for="category in categoryOptions" :key="category.id" :value="category.id">
              {{ category.displayName }}
            </option>
          </select>
        </div>

        <div class="filter-group search-group">
          <label for="search">Search</label>
          <input
            id="search"
            v-model="searchText"
            type="text"
            placeholder="Search by name, part number, manufacturer, shelf..."
          />
        </div>

        <div class="filter-group">
          <label>&nbsp;</label>
          <button
            type="button"
            class="btn btn-secondary"
            @click="clearFilters"
            :disabled="!searchText && !filterCategory"
          >
            Clear filters
          </button>
        </div>
      </div>

      <div class="product-table-wrapper">
        <table class="product-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Part number</th>
              <th>Manufacturer</th>
              <th>Hyperlink</th>
              <th>Category</th>
              <th>Shelf</th>
              <th>In Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="product in filteredProducts" :key="product.id">
              <td data-label="ID">{{ product.id }}</td>
              <td data-label="Name">{{ product.name }}</td>
              <td data-label="Part number">{{ product.part_number }}</td>
              <td data-label="Manufacturer">{{ product.manufacturer }}</td>
              <td data-label="Hyperlink">
                <a
                  v-if="product.hyperlink"
                  :href="product.hyperlink"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open
                </a>
                <span v-else class="muted">-</span>
              </td>
              <td data-label="Category">{{ getCategoryName(product.category_id) }}</td>
              <td data-label="Shelf">{{ getShelfLabel(product) }}</td>
              <td data-label="In Stock">
                <span
                  class="stock-value"
                  :class="product.quantity > 0 ? 'stock-green' : 'stock-red'"
                >
                  {{ product.quantity }}
                </span>
              </td>
              <td data-label="Actions" class="cell-actions">
                <div class="table-actions">
                  <button type="button" class="btn btn-secondary btn-sm" @click="editProduct(product)">Edit</button>
                  <button
                    type="button"
                    class="btn btn-danger btn-sm"
                    :disabled="isLinkedToLoans(product)"
                    :title="isLinkedToLoans(product)
                      ? `Linked to ${loanText(product.loanCount)}, cannot be deleted`
                      : 'Delete product'"
                    @click="deleteProduct(product)"
                  >
                    Delete
                  </button>
                </div>
                <small v-if="isLinkedToLoans(product)" class="muted">
                  Linked to {{ loanText(product.loanCount) }}
                </small>
              </td>
            </tr>

            <tr v-if="filteredProducts.length === 0">
              <td colspan="9" class="empty-state">No products found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <transition name="fade">
      <div
        v-if="toast.visible"
        class="toast-notification"
        :class="`toast-${toast.type}`"
        role="status"
        aria-live="polite"
      >
        {{ toast.text }}
      </div>
    </transition>
  </section>
</template>