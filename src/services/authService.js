import { USE_BACKEND } from '../api/backend'
import client from '../api/client'
import { session } from '../api/session'
import { clearIdentity } from '../api/identity'
import { ROLES } from '../constants/roles'

const STORAGE_KEY = 'shiftq_user'

const DEMO_USERS = [
  { id: 1, name: 'Ahmed Khaled', email: 'admin@shiftq.com', password: '123456', role: ROLES.ADMIN },
  { id: 2, name: 'Mera Attalah', email: 'hr@shiftq.com', password: '123456', role: ROLES.HR },
  { id: 3, name: 'Gerges Nabil', email: 'employee@shiftq.com', password: '123456', role: ROLES.EMPLOYEE },
]

// Backend role names (SeedRoles.sql) -> the 3 roles the frontend knows.
const BACKEND_ROLES = {
  admin: ROLES.ADMIN,
  companyadmin: ROLES.ADMIN,
  hr: ROLES.HR,
  manager: ROLES.HR,
  employee: ROLES.EMPLOYEE,
}

// The login response has no role name, but the JWT does ("role" claim), so we read it from the token.
function readJwt(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(payload))
  } catch {
    return {}
  }
}

function roleFromClaims(claims) {
  const raw =
    claims.role ||
    claims['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
    ''
  const name = Array.isArray(raw) ? raw[0] : raw
  return BACKEND_ROLES[String(name).toLowerCase()] ?? null
}

async function loginWithBackend(email, password) {
  let data
  try {
    // POST /api/Auth/login -> { token, tokenType, expiresAt, user: { userId, fullName, email, companyId, roleId } }
    data = await client.post('/auth/login', { email, password }).then((r) => r.data)
  } catch (err) {
    throw new Error(err.message || 'Invalid email or password')
  }

  const role = roleFromClaims(readJwt(data.token))
  if (!role) throw new Error('This account has no role in the app. Please contact support.')

  session.token = data.token
  return {
    id: data.user.userId,
    name: data.user.fullName,
    email: data.user.email,
    companyId: data.user.companyId,
    role,
    token: data.token,
    expiresAt: data.expiresAt,
  }
}

export async function login(email, password) {
  let user
  if (USE_BACKEND) {
    user = await loginWithBackend(email, password)
  } else {
    const found = DEMO_USERS.find((u) => u.email === email && u.password === password)
    if (!found) throw new Error('Invalid email or password')
    user = { id: found.id, name: found.name, email: found.email, role: found.role }
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
  return user
}

export function logout() {
  session.token = null
  clearIdentity()
  localStorage.removeItem(STORAGE_KEY)
}

export function getStoredUser() {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  const user = JSON.parse(raw)

  // Real backend: put the saved token back (the token only lives in memory otherwise, so a refresh would lose it).
  if (USE_BACKEND) {
    const expired = !user.token || (user.expiresAt && new Date(user.expiresAt) <= new Date())
    if (expired) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    session.token = user.token
  }
  return user
}
