import { createSlice } from '@reduxjs/toolkit'
import { readJSON, writeJSON, remove } from '../utils/storage'

function readToken() {
  try { return localStorage.getItem('token') } catch { return null }
}

const initialState = {
  token: readToken(),
  user: readJSON('user', null)
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess(state, { payload }) {
      state.token = payload.token
      state.user = payload.user
      try { localStorage.setItem('token', payload.token) } catch { /* ignore */ }
      writeJSON('user', payload.user)
    },
    updateUser(state, { payload }) {
      state.user = { ...state.user, ...payload }
      writeJSON('user', state.user)
    },
    logout(state) {
      state.token = null
      state.user = null
      remove('token', 'user')
    }
  }
})

export const { loginSuccess, updateUser, logout } = authSlice.actions
export default authSlice.reducer
