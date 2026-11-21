<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { auth } from '../auth'

const router = useRouter()

const username = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)
const showPrivacyModal = ref(false)

const login = async () => {
  error.value = ''
  loading.value = true

  try {
    await auth.login(username.value, password.value)
    router.push(auth.user.role === 'user' ? '/products' : '/manage-products')
  } catch (err) {
    console.error('Login error:', err)
    error.value = err.response?.data?.message || 'Login failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <form class="login-card" @submit.prevent="login">
      <h1>Login</h1>

      <p v-if="error" class="error">{{ error }}</p>

      <div class="form-group">
        <label for="username">Username</label>
        <input
          id="username"
          v-model="username"
          type="text"
          placeholder="Enter username"
          required
        />
      </div>

      <div class="form-group">
        <label for="password">Password</label>
        <input
          id="password"
          v-model="password"
          type="password"
          placeholder="Enter password"
          required
        />
      </div>

      <button type="submit" :disabled="loading" class="submit-btn">
        {{ loading ? 'Logging in...' : 'Login' }}
      </button>
      <router-link to="/forgot-password"> Did you forget your password?</router-link>

      <div class="gdpr-footer">
        <p>
          By logging in, you acknowledge our
          <button type="button" class="link-btn" @click="showPrivacyModal = true">
            Privacy Notice (GDPR)
          </button>.
        </p>
      </div>
    </form>

    <!-- GDPR Privacy Notice Modal -->
    <div v-if="showPrivacyModal" class="modal-overlay" @click.self="showPrivacyModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Privacy Notice (GDPR)</h2>
          <button type="button" class="close-btn" @click="showPrivacyModal = false">&times;</button>
        </div>
        
        <div class="modal-body">
          <p><strong>1. Data Controller</strong><br>
          Savonia University of Applied Sciences<br>
          </p>

          <p><strong>3. Name of the Register</strong><br>
          IoT Storage Management System.</p>

          <p><strong>4. Purpose and Legal Basis for Processing</strong><br>
          Personal data is processed to manage inventory, equipment loans, and returns in Savonia's IoT laboratory.</p>

          <p><strong>5. Personal Data Collected</strong><br>
          Only necessary data is collected:<br>
          • <strong>Username</strong> (user identification)<br>
          • <strong>Email address</strong> (authentication and password recovery)<br>
          • <strong>Password</strong> (stored securely as a cryptographic hash)<br>
          • <strong>User Role</strong> (User / Admin / Root)<br>
          • <strong>Loan History</strong> (borrowed items, timestamps, and loan notes)</p>

          <p><strong>6. Data Sources</strong><br>
          User accounts and data are created by authorized system administrators.</p>

          <p><strong>7. Data Transfers and Retention</strong><br>
          Data is not shared with third parties or transferred outside the EU/EEA. User accounts are retained only for the duration of the user's authorized access and deleted by an administrator upon termination of access.</p>

          <p><strong>8. Data Security</strong><br>
          Passwords are encrypted (hashed) and access is restricted using role-based permissions.</p>

          <p><strong>9. Rights of the Data Subject</strong><br>
          Under GDPR, you have the right to access your data, request rectification of inaccurate data, request erasure when access ends, and lodge a complaint with the Office of the Data Protection Ombudsman (tietosuoja.fi).</p>
        </div>

        <div class="modal-footer">
          <button type="button" class="submit-btn" @click="showPrivacyModal = false">Close</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: calc(100vh - 80px);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px;
}

.login-card {
  width: 100%;
  max-width: 380px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 12px;
  padding: 28px;
}

.form-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 16px;
}

label {
  margin-bottom: 6px;
  font-weight: 600;
}

input {
  padding: 10px 12px;
  border: 1px solid #ccc;
  border-radius: 8px;
}

.submit-btn {
  width: 100%;
  padding: 11px;
  border: none;
  border-radius: 8px;
  background: #24364a;
  color: white;
  font-weight: 600;
  cursor: pointer;
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.error {
  color: #d32f2f;
  margin-bottom: 16px;
  text-align: center;
}

/* GDPR Footer Link */
.gdpr-footer {
  margin-top: 18px;
  text-align: center;
  font-size: 0.85rem;
  color: #666;
}

.link-btn {
  background: none;
  border: none;
  padding: 0;
  color: #24364a;
  text-decoration: underline;
  font-weight: 600;
  cursor: pointer;
  font-size: inherit;
}

.link-btn:hover {
  color: #162230;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 16px;
}

.modal-content {
  background: white;
  width: 100%;
  max-width: 600px;
  max-height: 85vh;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}

.modal-header {
  padding: 16px 24px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.25rem;
  color: #24364a;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  line-height: 1;
  cursor: pointer;
  color: #666;
}

.modal-body {
  padding: 20px 24px;
  overflow-y: auto;
  font-size: 0.9rem;
  line-height: 1.5;
  color: #333;
}

.modal-body p {
  margin-bottom: 14px;
}

.modal-footer {
  padding: 16px 24px;
  border-top: 1px solid #eee;
}
</style>
