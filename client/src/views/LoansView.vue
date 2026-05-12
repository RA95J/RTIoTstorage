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
                <input
                  type="number"
                  v-model.number="loan.returnAmount[index]"
                  :min="0"
                  :max="loan.amount[index]"
                  @input="validateQuantity(loan, index)"
                />
              </li>
            </ul>
            <p v-else>Ei tuotteita.</p>
          </div>
            <button @click="returnLoan(loan)">Palauta lainat</button> <!-- Palauta nappi -->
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
//TODO: vaihda user id kirjautuneen käyt. mukaan
const userId = 2 //localStorage.getItem('userId')

// const fetchUserLoans = async () => {
//   try {
//     if (!userId) {
//       error.value = 'Käyttäjän id puuttuu.'
//       return
//     }

//     const res = await axios.get(`/api/loan/${userId}`)
//     loans.value = res.data
//   } catch (err) {
//     console.error('Virhe käyttäjän lainojen haussa:', err)
//     error.value = err.response?.data?.message || 'Lainojen haku epäonnistui.'
//   } finally {
//     loading.value = false
//   }
// }


// TODO: kun admin vailitsee kaikki käyttäjät silloin ota tämä funktio touhuun
const loadAllLoans = async () => {
  const res = await fetch('/api/loan')
  loans.value = await res.json()
}

const fetchUserLoans = async (userId) => {
  try {
    if (!userId) {
      error.value = 'Käyttäjän ID puuttuu.';
      return;
    }

    const res = await axios.get(`/api/loan/${userId}`);
    loans.value = res.data;

    // Alustetaan returnAmount jokaiselle tuotteelle
    loans.value.forEach(loan => {
      loan.returnAmount = new Array(loan.productName.length).fill(0);
    });
  } catch (err) {
    console.error('Virhe käyttäjän lainojen haussa:', err);
    error.value = err.response?.data?.message || 'Lainojen haku epäonnistui.';
  } finally {
    loading.value = false;
  }
};


const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString('fi-FI')
}

// const increaseQuantity = (loan, index) => {
//   if (loan.returnAmount[index] < loan.amount[index]) {
//     loan.returnAmount[index] += 1;
//   }
// };

// const decreaseQuantity = (loan, index) => {
//   if (loan.returnAmount[index] > 0) {
//     loan.returnAmount[index] -= 1;
//   }
// };


const validateQuantity = (loan, index) => {
  if (loan.returnAmount[index] < 0) {
    loan.returnAmount[index] = 0;
  } else if (loan.returnAmount[index] > loan.amount[index]) {
    loan.returnAmount[index] = loan.amount[index];
  }
};

const returnLoan = async (loan) => {
  try {
    const updates = loan.productId.map((productId, index) => {
      const originalAmount = Number(loan.amount[index])
      const returnAmount = Number(loan.returnAmount[index] || 0)
      const updatedQuantity = Math.max(0, originalAmount - returnAmount)

      return {
        productId,
        quantity: updatedQuantity
      }
    })

    await axios.put('/api/loanproduct/return', {
      loanId: loan.loanId,
      updates
    })

    console.log('Products returned successfully.')
  } catch (error) {
    console.error('Error returning loan:', error)
  }

  fetchUserLoans(userId)
}


onMounted(() => {
  fetchUserLoans(userId)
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