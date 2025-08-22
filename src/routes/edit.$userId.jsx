import { createFileRoute } from '@tanstack/react-router'
import UserForm from '../components/UserForm'

export const Route = createFileRoute('/edit/$userId')({
  component: UserForm,
})
