import { trpc } from '@/shared/api'
import { useRouter } from 'next/router'
import { useSession } from 'next-auth/react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useEffect } from 'react'
import { Warning } from '@/shared/ui/warning/ui/Warning'

const UpdateEventSchema = z.object({
  title: z.string().min(1, 'Название обязательно'),
  description: z.string().optional(),
  date: z.string().min(1, 'Дата обязательна'),
})

type UpdateEventSchema = z.infer<typeof UpdateEventSchema>

export default function EditEvent() {
  const router = useRouter()
  const { data: session } = useSession()
  
  const eventId = Number(router.query.id)

  const { data: event, isLoading } = trpc.event.findUnique.useQuery({
    id: eventId,
  })

  const { mutate, isLoading: isUpdating } = trpc.event.update.useMutation({
    onSuccess: () => {
      router.push(`/events/${eventId}`)
    },
    onError: (error) => {
      alert(error.message)
    },
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<UpdateEventSchema>({
    resolver: zodResolver(UpdateEventSchema),
    mode: 'onChange',
  })

  const onSubmit = (data: UpdateEventSchema) => {
    mutate({
      id: eventId,
      title: data.title,
      description: data.description,
      date: new Date(data.date),
    })
  }

  useEffect(() => {
    if (event) {
      reset({
        title: event.title,
        description: event.description || '',
        date: event.date.toISOString().split('T')[0],
      })
    }
  }, [event, reset])

  if (isLoading) {
    return <Warning message='Загрузка...' />
  }

  if (!session) {
    return <Warning message='Необходима авторизация' />
  }

  if (!event) {
    return <Warning message='Событие не найдено' />
  }

  if (event.authorId !== session.user.id) {
    return <Warning message='Нет прав для редактирования этого события' />
  }

  return (
    <div className='max-w-2xl mx-auto py-8'>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold text-gray-900'>
          Редактирование события
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className='space-y-8'>
        <div className='space-y-6'>
          <div>
            <label
              htmlFor='title'
              className='block text-sm font-medium leading-6 text-gray-900'
            >
              Название события
            </label>
            <div className='mt-2'>
              <input
                type='text'
                id='title'
                placeholder='Введите название события'
                className='block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6'
                {...register('title')}
              />
            </div>
            {errors.title && (
              <p className='mt-2 text-sm text-red-600'>
                {errors.title.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor='description'
              className='block text-sm font-medium leading-6 text-gray-900'
            >
              Описание
            </label>
            <div className='mt-2'>
              <textarea
                id='description'
                rows={4}
                placeholder='Расскажите подробнее о событии...'
                className='block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6'
                {...register('description')}
              />
            </div>
            {errors.description && (
              <p className='mt-2 text-sm text-red-600'>
                {errors.description.message}
              </p>
            )}
          </div>

          <div className='w-min'>
            <label
              htmlFor='date'
              className='block text-sm font-medium leading-6 text-gray-900'
            >
              Дата проведения
            </label>
            <div className='mt-2'>
              <input
                id='date'
                type='date'
                className='block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6'
                {...register('date')}
              />
            </div>
            {errors.date && (
              <p className='mt-2 text-sm text-red-600'>{errors.date.message}</p>
            )}
          </div>
        </div>

        <div className='flex items-center justify-between pt-6'>
          <div className='flex gap-x-4 ml-auto'>
            <button
              type='button'
              className='px-4 py-2 text-sm font-semibold text-gray-900 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50'
              onClick={() => router.push(`/events/${eventId}`)}
            >
              Отмена
            </button>
            <button
              type='submit'
              disabled={isUpdating}
              className='px-4 py-2 text-sm font-semibold text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {isUpdating ? 'Сохранение...' : 'Обновить'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
