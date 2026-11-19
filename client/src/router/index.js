import { createRouter, createWebHistory } from 'vue-router'
import {auth} from '../auth'
import LoginView from '../views/LoginView.vue'
import Users from '../views/UsersView.vue'
import Products from '../views/ProductsView.vue'
import Loans from '../views/LoansView.vue'
import Shelves from '../views/ShelvesView.vue'
import ManageProductsView from '../views/ManageProductsView.vue'
import CategoriesView from '../views/CategoriesView.vue'
import ForgotPasswordView from '../views/ForgotPasswordView.vue'
import ResetPasswordView from '../views/ResetPasswordView.vue'

const routes = [
  {
    path: '/login',
    component: LoginView
  },
  {
    path: '/forgot-password',
    component: ForgotPasswordView

  },
  {
    path: '/reset-password',
    component: ResetPasswordView
  },
  {
    path: '/users',
    component: Users,
    meta: { requiresAuth: true,
      roles: ['admin', 'root']
     }
  },
  {
    path: '/products',
    component: Products,
    meta: { requiresAuth: true,
      roles: ['admin', 'user', 'root']
     }
  },
  {
    path: '/loans',
    component: Loans,
    meta: { requiresAuth: true,
      roles: ['admin', 'user', 'root']
     }
  },
  {
    path: '/shelves',
    component: Shelves,
    meta: { requiresAuth: true,
      roles: ['admin', 'root']
     }
  },
  {
    path: '/manage-products',
    component: ManageProductsView,
    meta: { requiresAuth: true,
      roles: ['admin', 'root']
     }
  },
  { path: '/:pathMatch(.*)*', redirect: '/login' },
  {
    path: '/categories',
    component: CategoriesView,
    meta: { requiresAuth: true,
      roles: ['admin', 'root']
     }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to) => {
  if (!auth.loaded) await auth.fetchMe()

  const user = auth.user
  const home = user?.role === 'user' ? '/products' : '/manage-products'

  if (to.path === '/login') return user ? home : true
  if (to.meta.requiresAuth && !user) return '/login'

  if (to.meta.roles && !to.meta.roles.includes(user.role)) {
    // never redirect to the page we're already heading to
    return to.path === home ? '/login' : home
  }

  return true
})

export default router