import { createFileRoute } from '@tanstack/react-router'
import UserDetail from '../components/UserDetail'

export const Route = createFileRoute('/user/$userId')({
  component: UserDetail,
})
