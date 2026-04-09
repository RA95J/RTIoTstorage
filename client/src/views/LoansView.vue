<template>
  <div class="loans-view">
    <h1>Loans</h1>

    <p v-if="loading">Ladataan lainoja...</p>
    <p v-else-if="error" class="error">{{ error }}</p>

    <div v-else>
      <p v-if="loans.length === 0">Sinulla ei ole lainoja.</p>

      <div v-else class="loan-list">
        <div v-for="loan in loans" :key="loan.loanId" class="loan-card">
          <p>Loan id: {{ loan.loanId }}</p>

          <p><strong>User:</strong> {{ loan.userName }}</p>
          <p><strong>Started:</strong> {{ formatDate(loan.startDate) }}</p>
          <p><strong>Note:</strong> {{ loan.note || '-' }}</p>

          <div class="products">
            <h3>Products:</h3>

            <ul v-if="loan.productName.length > 0">
              <li v-for="(name, index) in loan.productName" :key="`${loan.loanId}-${index}`">
                {{ name }} - quantity: {{ loan.amount[index] }}
              </li>
            </ul>

            <p v-else>Ei tuotteita.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const loans = ref([])
const loading = ref(true)
const error = ref('')

// Vaihda tämä siihen tapaan, jolla tallennat kirjautuneen käyttäjän
const userId = 2 //localStorage.getItem('userId')

const fetchUserLoans = async () => {
  try {
    if (!userId) {
      error.value = 'Käyttäjän id puuttuu.'
      return
    }

    const res = await axios.get(`/api/loan/${userId}`)
    loans.value = res.data
  } catch (err) {
    console.error('Virhe käyttäjän lainojen haussa:', err)
    error.value = err.response?.data?.message || 'Lainojen haku epäonnistui.'
  } finally {
    loading.value = false
  }
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString('fi-FI')
}

onMounted(() => {
  fetchUserLoans()
})
</script>

<style scoped>
.loans-view {
  padding: 20px;
}

.error {
  color: red;
}

.loan-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.loan-card {
  border: 1px solid #ccc;
  border-radius: 2px;
  padding: 16px;
}

.products {
  margin-top: 12px;
}

ul {
  padding-left: 20px;
}
</style>