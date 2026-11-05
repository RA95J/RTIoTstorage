<template>
  <div class="container">
    <header class="page-header">
      <div>
        <h1>Loans</h1>
        <p class="p">View active and inactive loans, and return products.</p>
      </div>
      <span class="count-badge">
        {{ loans.filter(loan => loan.active).length }} active loans
      </span>
    </header>

    <div class="filters">
      <div class="filter-group">
        <label for="status">Loan status</label>
        <select id="status" v-model="statusFilter">
          <option v-if="isAdmin" value="all">All loans</option>
          <option value="mine">My loans</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div class="filter-group search-group">
        <label for="search">Search</label>
        <input
          id="search"
          v-model="searchText"
          type="text"
          placeholder="Search by user, product, note, loan ID, location..."
        />
      </div>
    </div>

    

    <p v-if="loading">Loading loans...</p>
    <p v-else-if="error" class="error">{{ error }}</p>

    <div v-else>
      <div v-if="loans.length === 0" class="empty-state">
        <strong>No active loans</strong>
        <span>There are no loans to display right now.</span>
      </div>

      <div v-else-if="filteredLoans.length === 0" class="empty-state">
        <strong>No loans found</strong>
        <span>No loans match your search or status filter.</span>
        <button type="button" class="primary-button" @click="clearFilters">Clear filters</button>
      </div>
      <div v-else class="loan-list">
        <div v-for="loan in filteredLoans" :key="loan.loanId" class="loan-card">
          <div class="loan-content">
            <div class="loan-card-header">
              <h2>#{{ loan.loanId }}</h2>
              <button
                type="button"
                class="status-badge"
                :class="loan.active ? 'status-active' : 'status-ended'"
                @click="toggleLoanStatus(loan)"
                :disabled="loan.statusUpdating"
              >
                {{ loan.statusUpdating ? 'Updating...' : (loan.active ? 'Active' : 'Inactive') }}
              </button>
            </div>

            <div class="loan-meta">
              <p><span>User:</span><strong>{{ loan.userName }}</strong></p>
              <p><span>Started:</span><strong>{{ formatDate(loan.startDate) }}</strong></p>
            </div>

            <div class="products">
              <h3>Products in this loan</h3>
              <ul v-if="loan.productName.length > 0" class="product-list">
                <li
                  v-for="(name, index) in loan.productName"
                  :key="`${loan.loanId}-${index}`"
                  class="product-row"
                >
                  <div class="product-info-block">
                    <span class="product-name">{{ name }}</span>
                    <span class="shelf-info">Location: {{ loan.shelfLocation[index] || '-' }}, Shelf: {{ loan.shelfSpace[index] || '-' }}</span>
                    <span class="quantity-label">{{ loan.totalQuantity[index] - loan.amount[index] }} / {{ loan.totalQuantity[index] }} returned</span>
                  </div>

                  <label class="return-input">
                    <span>Return</span>
                    <input
                      type="number"
                      v-model.number="loan.returnAmount[index]"
                      :min="0"
                      :max="loan.amount[index]"
                      @input="validateQuantity(loan, index)"
                    />
                  </label>
                </li>
              </ul>
              <p v-else class="muted">No products in this loan.</p>
            </div>

            <button class="primary-button" @click="returnLoan(loan)">Return selected products</button>
          </div>

          <aside class="loan-note-panel">
            <div class="note-header">
              <span class="card-label">Note</span>
              <button
                v-if="!loan.editingNote"
                type="button"
                class="note-edit-button"
                @click="startEditNote(loan)"
              >
                Edit
              </button>
            </div>

            <div
              v-if="!loan.editingNote"
              class="note-content"
              :class="{ 'note-empty': !loan.note }"
            >
              {{ loan.note || 'No note for this loan.' }}
            </div>

            <div v-else class="note-editor">
              <textarea
                v-model="loan.noteDraft"
                rows="5"
                maxlength="500"
                :disabled="loan.noteSaving"
                placeholder="Write a note..."
              ></textarea>
              <div class="note-actions">
                <button
                  type="button"
                  class="primary-button"
                  :disabled="loan.noteSaving"
                  @click="saveNote(loan)"
                >
                  {{ loan.noteSaving ? 'Saving...' : 'Save' }}
                </button>
                <button
                  type="button"
                  class="note-cancel-button"
                  :disabled="loan.noteSaving"
                  @click="cancelEditNote(loan)"
                >
                  Cancel
                </button>
              </div>
              <p v-if="loan.noteError" class="error">{{ loan.noteError }}</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import api from '../api'
import { auth } from '../auth'

const loans = ref([])
const loading = ref(true)
const error = ref('')
const searchText = ref('')
const statusFilter = ref('all')

const clearFilters = () => {
  searchText.value = ''
  statusFilter.value = 'all'
}

const loadAllLoans = async () => {
  try {
    const res = await api.get('/loan')
    loans.value = res.data
    loans.value.forEach(loan => {
      loan.returnAmount = new Array(loan.productName.length).fill(0)
    })
    error.value = ''
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to fetch loans.'
  } finally {
    loading.value = false
  }
}

const fetchUserLoans = async () => {
  try {
    const res = await api.get('/loan/mine')
    loans.value = res.data
    loans.value.forEach(loan => {
      loan.returnAmount = new Array(loan.productName.length).fill(0)
    })
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to fetch loans.'
  } finally {
    loading.value = false
  }
}

const isAdmin = computed(() => ['admin', 'root'].includes(auth.user?.role))

const loadLoans = async () => {
  if (isAdmin.value) {
    await loadAllLoans()
  } else {
    await fetchUserLoans()
  }
}

onMounted(() => {
  loadLoans()
})

const formatDate = (dateString) => {
  if (!dateString) return '-'
  
  // Format the date using Finnish locale, then replace 'klo' with 'at'
  return new Date(dateString)
    .toLocaleString('fi-FI')
    .replace('klo', 'at')
}

const toggleLoanStatus = async (loan) => {
  const newStatus = !loan.active
  loan.statusUpdating = true
  try {
    const res = await api.patch(`/loan/${loan.loanId}/status`, { active: newStatus })
    loan.active = res.data.loan.active
  } catch (err) {
    error.value = err.response?.data?.message || 'Status update failed.'
  } finally {
    loan.statusUpdating = false
  }
}

const startEditNote = (loan) => {
  loan.noteDraft = loan.note || ''
  loan.noteError = ''
  loan.editingNote = true
}

const cancelEditNote = (loan) => {
  loan.editingNote = false
  loan.noteDraft = ''
  loan.noteError = ''
}

const saveNote = async (loan) => {
  loan.noteSaving = true
  loan.noteError = ''
  try {
    const res = await api.patch(`/loan/${loan.loanId}/note`, {
      note: loan.noteDraft.trim(),
    })
    loan.note = res.data.loan.note
    loan.editingNote = false
  } catch (err) {
    loan.noteError = err.response?.data?.message || 'Failed to save note.'
  } finally {
    loan.noteSaving = false
  }
}

const validateQuantity = (loan, index) => {
  if (loan.returnAmount[index] < 0) loan.returnAmount[index] = 0
  if (loan.returnAmount[index] > loan.amount[index]) loan.returnAmount[index] = loan.amount[index]
}

const returnLoan = async (loan) => {

  try {
    const stockUpdates = []
    const loanUpdates = []

    loan.productId.forEach((productId, index) => {
      const originalAmount = Number(loan.amount[index])
      const returnAmount = Number(loan.returnAmount[index] || 0)

      if (returnAmount > 0) {
        stockUpdates.push({ productId: productId, quantity: returnAmount })
      }

      // Loan record keeps what is still outstanding
      loanUpdates.push({
        productId,
        quantity: originalAmount - returnAmount,
      })
    })

    if (stockUpdates.length === 0) {
      alert('Nothing to return.')
      return
    }

    // Request increases amount in stock
    await api.put('/products/increaseqty', { loanId: loan.loanId, updates: stockUpdates })

    await api.put('/loanproduct/return', {
      loanId: loan.loanId,
      updates: loanUpdates,
    })
    console.log('Products returned successfully.')
  } catch (error) {
    console.error('Error returning loan:', error)
    alert(error.response?.data?.message || error.message)
  } finally {
    //isReturning.value = false
    await loadLoans()
  }
}


const filteredLoans = computed(() => {
  let result = loans.value

  if (statusFilter.value === 'mine') {
    result = result.filter((loan) => Number(loan.userId) === Number(auth.user?.id))
  } else if (statusFilter.value === 'active') {
    result = result.filter((loan) => loan.active)
  } else if (statusFilter.value === 'inactive') {
    result = result.filter((loan) => !loan.active)
  }


  if (searchText.value.trim()) {
    // "#8" finds loan 8, same as "8"
    const query = searchText.value.toLowerCase().trim().replace(/^#/, '')

    result = result.filter((loan) => {
      const valuesToSearch = [
        loan.loanId,
        loan.userName,
        loan.note,
        formatDate(loan.startDate),
        ...(loan.productName ?? []),
        ...(loan.shelfLocation ?? []),
        ...(loan.shelfSpace ?? [])
      ]

      return valuesToSearch.some((value) =>
        String(value ?? '').toLowerCase().includes(query)
      )
    })
  }

  return result
})

onMounted(async () => {
  auth.user.value =  auth.fetchMe()
  if (!auth.user.value) {
    loading.value = false   
    return
  }
  await loadLoans()
})

</script>

<style scoped>

.loan-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.loan-card {
  background-color: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
@media (min-width: 900px) {
  .loan-card {
    flex-direction: row;
  }
}

.loan-content {
  padding: var(--spacing-lg);
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.loan-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.loan-card-header h2 {
  margin: 0;
  font-size: 1.5rem;
}

.loan-meta {
  display: flex;
  gap: var(--spacing-lg);
  font-size: 0.9rem;
  border-bottom: 1px solid #f1f5f9;
  padding-bottom: var(--spacing-md);
}
.loan-meta p span {
  color: var(--text-muted);
  margin-right: var(--spacing-sm);
}

.products h3 {
  font-size: 1rem;
  margin-bottom: var(--spacing-sm);
}
.product-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}
.product-row {
  background-color: #f8fafc;
  padding: var(--spacing-md);
  border-radius: 6px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: var(--spacing-md);
}
.product-info-block {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.product-name {
  font-weight: 600;
}
.shelf-info, .quantity-label {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.return-input {
display: flex;
align-items: center;
gap: var(--spacing-sm);
font-size: 0.875rem;
}
.return-input input {
width: 70px !important;
padding: 0.4rem;
}
.loan-note-panel {
  word-break: break-word;
  overflow-wrap: break-word;
  padding: var(--spacing-md, 16px);
  background-color: rgba(0, 0, 0, 0.02);
  border-left: 1px solid var(--border-color);
}

@media (min-width: 900px) {
.loan-note-panel {
width: 280px;
border-top: none;
border-left: 1px solid var(--border-color);
background-color: #fafafa;
}
}
.card-label {
font-size: 0.75rem;
text-transform: uppercase;
letter-spacing: 0.05em;
font-weight: 700;
color: var(--text-muted);
}
.note-content {
font-size: 0.9rem;
line-height: 1.5;
white-space: pre-line;
}
.note-empty {
color: var(--text-muted);
font-style: italic;
}

.note-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-sm);
}
.note-edit-button,
.note-cancel-button {
  background: none;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  padding: 0.25rem 0.6rem;
  font-size: 0.8rem;
  cursor: pointer;
}
.note-editor {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}
.note-editor textarea {
  width: 100%;
  resize: vertical;
  font: inherit;
  padding: 0.5rem;
  box-sizing: border-box;
}
.note-actions {
  display: flex;
  gap: var(--spacing-sm);
}

</style>