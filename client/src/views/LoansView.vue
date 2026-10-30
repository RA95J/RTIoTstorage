<template>
  <div class="loans-view">
    <header class="page-header">
      <div>
        <h1>Loans</h1>
        <p class="page-intro">View active and inactive loans, and return products.</p>
      </div>
      <span class="count-badge">
        {{ loans.filter(loan => loan.active).length }}
        active loans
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


    <div v-if="!loading && !error" class="results-info">
      Found {{ filteredLoans.length }} loan<span v-if="filteredLoans.length !== 1">s</span>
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
          <!-- Vasen palsta: otsikko, meta, tuotteet, nappi -->
          <div class="loan-content">
            <div class="loan-card-header">
              <div>
                <h2>#{{ loan.loanId }}</h2>
              </div>
              <button
                type="button"
                class="status-badge"
                :class="loan.active ? 'status-active' : 'status-ended'"
                @click="toggleLoanStatus(loan)"
                :disabled="loan.statusUpdating"
              >
                <template v-if="loan.statusUpdating">
                  Updating...
                </template>
                <template v-else>
                  {{ loan.active ? 'Active' : 'Inactive' }}
                </template>
              </button>
            </div>

            <div class="loan-meta">
              <p><span>User</span><strong>{{ loan.userName }}</strong></p>
              <p><span>Started</span><strong>{{ formatDate(loan.startDate) }}</strong></p>
            </div>

            <div class="products">
              <h3>Products in this loan</h3>
              <ul v-if="loan.productName.length > 0" class="product-list">
                <li
                  v-for="(name, index) in loan.productName"
                  :key="`${loan.loanId}-${index}`"
                  class="product-row"
                >
                  <span class="product-name">{{ name }}</span>
                  <span class="shelf-info">Location: {{ loan.shelfLocation[index] || '-' }}, Shelf: {{ loan.shelfSpace[index] || '-' }}</span>
                  <span class="quantity-label">{{ loan.totalQuantity[index] - loan.amount[index] }} / {{ loan.totalQuantity[index] }} returned</span>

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

          <!-- Oikea palsta: Note koko kortin korkuisena -->
          <aside class="loan-note-panel">
            <span class="card-label">Note</span>
            <div class="note-content" :class="{ 'note-empty': !loan.note }">
              {{ loan.note || 'No note for this loan.' }}
            </div>
          </aside>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
//import axios from 'axios'
import api from '../api'
//import {getUserInfo} from '../helpers'
import {auth} from '../auth'
const loans = ref([])
const products = ref([])
const loading = ref(true)
const error = ref('')
//const user = ref(null)
const searchText = ref('')
const statusFilter = ref('all')


const loadAllLoans = async () => {
  try {
    const res = await api.get('/loan')
    loans.value = res.data

    loans.value.forEach(loan => {
      loan.returnAmount = new Array(loan.productName.length).fill(0)
    })
    error.value = ''
  } catch (err) {
    console.error('Virhe kaikkien lainojen haussa:', err)
    error.value = err.response?.data?.message || 'Lainojen haku epäonnistui.'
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
    console.error('Virhe käyttäjän lainojen haussa:', err)
    error.value = err.response?.data?.message || 'Lainojen haku epäonnistui.'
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


const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString('fi-FI')
}


const toggleLoanStatus = async (loan) => {
const newStatus = !loan.active

loan.statusUpdating = true

try {
const res = await api.patch(`/loan/${loan.loanId}/status`, {
active: newStatus
})


loan.active = res.data.loan.active

} catch (err) {
console.error('Lainan tilan päivitys epäonnistui:', err)

error.value =
  err.response?.data?.message ||
  'Lainan tilan päivittäminen epäonnistui.'

} finally {
loan.statusUpdating = false
}
}



const validateQuantity = (loan, index) => {
  if (loan.returnAmount[index] < 0) {
    loan.returnAmount[index] = 0;
  } else if (loan.returnAmount[index] > loan.amount[index]) {
    loan.returnAmount[index] = loan.amount[index];
  }
};

const returnLoan = async (loan) => {
  // if (isReturning.value) return
  // isReturning.value = true

  try {
    const stockUpdates = []
    const loanUpdates = []

    loan.productId.forEach((productId, index) => {
      const originalAmount = Number(loan.amount[index])
      const returnAmount = Number(loan.returnAmount[index] || 0)

      if (Number.isNaN(originalAmount) || Number.isNaN(returnAmount) || returnAmount < 0) {
        throw new Error('Invalid amount')
      }
      if (returnAmount > originalAmount) {
        throw new Error('Cannot return more than was loaned')
      }

      // Stock gets back what was returned (backend adds this)
      if (returnAmount > 0) {
        stockUpdates.push({ id: productId, quantity: returnAmount })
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

    // One request updates all returned products
    await api.put('/products/quantities', { updates: stockUpdates })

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

  // if (statusFilter.value === 'active') {
  //   result = result.filter((loan) => loan.active)
  // } else if (statusFilter.value === 'inactive') {
  //   result = result.filter((loan) => !loan.active)
  // }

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
.loans-view {
  color: #24364a;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  margin-bottom: 28px;
}

.eyebrow,
.card-label {
  color: #187f8c;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

h1,
h2,
h3 {
  color: #24364a;
}

h1 {
  margin-top: 4px;
  font-size: 2.1rem;
  font-weight: 700;
}

.page-intro {
  margin-top: 4px;
  color: #687789;
}

.count-badge,
.status-badge {
  border-radius: 999px;
  padding: 7px 12px;
  background: #e6f5f4;
  color: #146c76;
  font-size: 0.85rem;
  font-weight: 700;
  white-space: nowrap;
}

.error {
  padding: 12px 14px;
  border: 1px solid #f1c1bb;
  border-radius: 8px;
  background: #fff5f3;
  color: #a33a30;
}

.loan-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.loan-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(240px, 28%);
  gap: 24px;
  padding: 22px;
  border: 1px solid #e0e7ed;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 5px 18px rgba(36, 54, 74, 0.06);
}

.loan-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #edf1f5;
}

.loan-card h2 {
  margin-top: 2px;
  font-size: 1.25rem;
  font-weight: 700;
}

.loan-meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  padding: 18px 0;
}

.loan-meta p {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.loan-meta span,
.quantity-label,
.return-input span {
  color: #778596;
  font-size: 0.8rem;
}

.loan-meta strong {
  overflow-wrap: anywhere;
}

.products {
  padding: 16px;
  border-radius: 8px;
  background: #f7fafb;
}

.products h3 {
  margin-bottom: 10px;
  font-size: 0.95rem;
  font-weight: 700;
}

ul {
  padding: 0;
  list-style: none;
}

li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto auto;
  align-items: center;
  gap: 14px;
  padding: 10px 0;
  border-top: 1px solid #e5ecef;
}

.product-name {
  font-weight: 600;
}

.return-input {
  display: flex;
  align-items: center;
  gap: 8px;
}

input {
  width: 72px;
  padding: 8px;
  border: 1px solid #cfd8dc;
  border-radius: 6px;
  font: inherit;
}

.primary-button {
  margin-top: 18px;
  padding: 10px 15px;
  border: 0;
  border-radius: 6px;
  background: #187f8c;
  color: #fff;
  cursor: pointer;
  font: inherit;
  font-weight: 700;
}

.primary-button:hover {
  background: #126a75;
}

.empty-state {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 36px;
  border: 1px dashed #cbd7df;
  border-radius: 10px;
  color: #687789;
  text-align: center;
}

.empty-state strong {
  color: #24364a;
}

.muted {
  color: #778596;
}

/* ---------- Note-paneeli ---------- */
.loan-content {
  min-width: 0;
  /* Tuoterivit reagoivat vasemman palstan todelliseen leveyteen */
  container-type: inline-size;
}

.loan-note-panel {
  position: relative;
  min-height: 200px;
  padding: 16px;
  border: 1px solid #e5ecef;
  border-radius: 8px;
  background: #f7fafb;
}

/* Absoluuttinen sijoittelu: pitkä note vierittyy eikä venytä korttia */
.note-content {
  position: absolute;
  top: 44px;
  right: 16px;
  bottom: 16px;
  left: 16px;
  overflow-y: auto;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.5;
}

.note-empty {
  color: #778596;
  font-style: italic;
}

/* Kun vasen palsta on kapea, tuoterivi menee kahdelle riville */
@container (max-width: 560px) {
  .product-row {
    grid-template-columns: minmax(0, 1fr) auto;
    row-gap: 4px;
  }

  .product-name,
  .shelf-info,
  .quantity-label {
    grid-column: 1;
  }

  .return-input {
    grid-column: 2;
    grid-row: 1 / span 2;
  }
}

@container (max-width: 360px) {
  .loan-meta {
    grid-template-columns: 1fr;
  }
}

/* Kapea näyttö: note siirtyy kortin alaosaan */
@media (max-width: 900px) {
  .loan-card {
    grid-template-columns: minmax(0, 1fr);
  }

  .loan-note-panel {
    min-height: 0;
  }

  .note-content {
    position: static;
    max-height: 200px;
    margin-top: 8px;
  }
}

@media (max-width: 640px) {
  .page-header,
  .loan-card-header {
    flex-direction: column;
  }

  .loan-meta {
    grid-template-columns: 1fr;
  }

  li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto auto;
  align-items: center;
  gap: 14px;
  padding: 10px 0;
  border-top: 1px solid #e5ecef;
}

  .quantity-label {
    grid-column: 1;
  }

  .return-input {
    grid-column: 2;
    grid-row: 1 / span 2;
  }
}

.product-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.product-row {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1.2fr) auto auto;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
}

.product-name {
  text-align: left;
  overflow-wrap: anywhere;
}

.shelf-info {
  text-align: left;
  overflow-wrap: anywhere;
}

.quantity-label {
  text-align: right;
  white-space: nowrap;
}

.return-input {
  display: flex;
  align-items: center;
  gap: 6px;
}

.return-input input {
  width: 70px;
}

.status-badge {
  border: none;
  border-radius: 20px;
  padding: 7px 14px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.status-active {
  background-color: #dcfce7;
  color: #166534;
}

.status-active:hover {
  background-color: #bbf7d0;
}

.status-ended {
  background-color: #fee2e2;
  color: #991b1b;
}

.status-ended:hover {
  background-color: #fecaca;
}

.status-badge:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 220px;
  margin-bottom: 10px;
}

.search-group {
  flex: 1;
  min-width: 280px;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 20px;
  align-items: end;
}

.filter-group label {
  font-size: 0.95rem;
  font-weight: 600;
}

.filter-group select,
.filter-group input {
  width: 100%;
  padding: 10px 12px;
  box-sizing: border-box;
  border: 1px solid #cfd8dc;
  border-radius: 8px;
  background: #fff;
  font: inherit;
}

.filter-group select:focus,
.filter-group input:focus {
  outline: 2px solid #90caf9;
  outline-offset: 1px;
  border-color: #187f8c;
}

.results-info {
  margin-bottom: 12px;
  font-size: 0.95rem;
  color: #555;
}

.empty-state .primary-button {
  align-self: center;
}

@media (max-width: 640px) {
  .filter-group,
  .search-group {
    flex: 1 1 100%;
    min-width: 0;
  }
}
</style>