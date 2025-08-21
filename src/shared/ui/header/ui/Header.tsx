import { signIn, signOut, useSession } from 'next-auth/react'
import Image from 'next/image'
import Link from 'next/link'

export const Header = () => {
  const { data: session, status } = useSession()
  console.log(session, status)

  return (
    <header className='flex justify-between items-center mx-auto max-w-4xl mb-5 py-4'>
      <Link href={'/'}>
        <Image src='/logo.svg' alt='logo' height={30} width={150} />
      </Link>

      <nav className='flex items-center space-x-4'>
        {status === 'loading' ? (
          <div className='text-gray-500'>Загрузка...</div>
        ) : session ? (
          <div className='flex items-center space-x-4'>
            <span className='text-gray-700'>{session.user.name}</span>
            <button
              onClick={() => signOut()}
              className='text-gray-500 hover:text-gray-700 text-sm font-medium'
            >
              Выйти
            </button>
            <Link
              href='/events/create'
              className='bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-md text-sm font-medium'
            >
              Создать событие
            </Link>
          </div>
        ) : (
          <div className='flex items-center space-x-4'>
            <button
              onClick={() => signIn()}
              className='bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm font-medium'
            >
              Войти
            </button>
          </div>
        )}
      </nav>
    </header>
  )
}
