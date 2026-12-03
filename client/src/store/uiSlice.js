import { createSlice } from '@reduxjs/toolkit'

const uiSlice = createSlice({
  name: 'ui',
  initialState: { unreadNotifications: 0 },
  reducers: {
    setUnread(state, { payload }) { state.unreadNotifications = Math.max(0, payload) }
  }
})

export const { setUnread } = uiSlice.actions
export default uiSlice.reducer
