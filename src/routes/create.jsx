import { createFileRoute } from '@tanstack/react-router'
import UserForm from '../components/UserForm'

export const Route = createFileRoute('/create')({
  component: UserForm,
})
