import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import api from '../services/api'
import { updateUser } from '../store/authSlice'

// On app start, refresh the stored user from the server (also validates the token).
export default function AuthBootstrap() {
  const dispatch = useDispatch()
  const token = useSelector((state) => state.auth.token)

  useEffect(() => {
    if (!token) return
    api.get('/auth/me')
      .then(({ data }) => dispatch(updateUser(data.user)))
      .catch(() => { /* a 401 is handled by the api interceptor */ })
  }, [token, dispatch])

  return null
}
