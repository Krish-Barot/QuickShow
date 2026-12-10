import React from 'react'
import { Link } from 'react-router-dom'
import { assets } from '../../assets/assets'
import { ArrowLeftIcon } from 'lucide-react'

const AdminNavbar = () => {
  return (
    <div className='flex items-center justify-between px-6 md:px-10 h-16 border-b border-gray-300/30'>
      <Link to="/">
        <img src={assets.logo} alt="logo" className='w-36 h-auto' />
      </Link>

      <Link
        to="/"
        className='flex items-center gap-2 px-4 py-1.5 bg-primary hover:bg-primary-dull text-white text-sm rounded-full font-medium transition cursor-pointer'
      >
        <ArrowLeftIcon className='w-4 h-4' />
        <span>Back to Home</span>
      </Link>
    </div>
  )
}

export default AdminNavbar
