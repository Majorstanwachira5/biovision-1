import { ChevronLeft, ChevronRight } from 'lucide-react'
import React from 'react'

const Pagination = () => {
  return (
      
      <div className="flex justify-center items-center gap-2 self-stretch mt-4">
        <ChevronLeft className="w-8 h-8 cursor-pointer text-gray-400" />
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((page) => (
            <div
              key={page}
              className={`w-8 h-8 flex hover:cursor-pointer items-center justify-center ${
                page === 2
                  ? "bg-[#16A34A] hover:bg-[#15803D] rounded-full text-white"
                  : "text-gray-500 hover:text-gray-700"
              } text-sm font-medium transition-colors`}
            >
              {page}
            </div>
          ))}
          <span className="text-gray-400">...</span>
          <div className="w-8 h-8 flex items-center justify-center text-gray-500 text-sm font-medium hover:text-gray-700 cursor-pointer">15</div>
        </div>
        <ChevronRight className="w-8 h-8 cursor-pointer text-gray-400 hover:text-gray-600" />
      </div>
  )
}

export default Pagination