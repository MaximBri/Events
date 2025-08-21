import { EventDetail } from '@/entities/event'
import { trpc } from '@/shared/api'
import { useRouter } from 'next/router'
import { useSession } from 'next-auth/react'
import { Warning } from '@/shared/ui/warning/ui/Warning'

export default function Event() {
  const router = useRouter()
  const session = useSession()

  const { data, isLoading } = trpc.event.findUnique.useQuery({
    id: Number(router.query.id),
  })

  const isAuthor = session.data?.user.id === data?.authorId

  if (isLoading) {
    return <Warning message='Загрузка...' />
  }

  if (session.status === 'unauthenticated') {
    return <Warning message='Необходима авторизация' />
  }

  if (!data) {
    return <Warning message='Событие не найдено' />
  }

  return <EventDetail isAuthor={isAuthor} eventId={data.id} {...data} />
}
