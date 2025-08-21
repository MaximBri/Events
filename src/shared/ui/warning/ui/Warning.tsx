import React, { FC } from 'react'

export const Warning: FC<{ message: string }> = ({ message }) => {
  return (
    <div className='flex justify-center items-center min-h-screen'>
      <div className='text-lg text-red-600'>{message}</div>
    </div>
  )
}
