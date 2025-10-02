import React from 'react'

const SimpleChart = ({ data, type = 'bar', height = 200, color = 'bg-primary-500' }) => {
  const maxValue = Math.max(...data.map(item => item.value))
  
  if (type === 'line') {
    return (
      <div className="relative" style={{ height: `${height}px` }}>
        <svg width="100%" height="100%" className="overflow-visible">
          <polyline
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-primary-500"
            points={data.map((item, index) => {
              const x = (index / (data.length - 1)) * 100
              const y = 100 - (item.value / maxValue) * 80
              return `${x},${y}`
            }).join(' ')}
          />
          {data.map((item, index) => {
            const x = (index / (data.length - 1)) * 100
            const y = 100 - (item.value / maxValue) * 80
            return (
              <circle
                key={index}
                cx={x}
                cy={y}
                r="4"
                fill="currentColor"
                className="text-primary-500"
              />
            )
          })}
        </svg>
      </div>
    )
  }
  
  if (type === 'bar') {
    return (
      <div className="flex items-end justify-between h-48 space-x-2">
        {data.map((item, index) => (
          <div key={index} className="flex flex-col items-center flex-1">
            <div 
              className={`w-full ${color} rounded-t`}
              style={{ 
                height: `${(item.value / maxValue) * 100}%`,
                minHeight: '4px'
              }}
            ></div>
            <span className="text-xs text-gray-500 mt-2">{item.label}</span>
          </div>
        ))}
      </div>
    )
  }
  
  return null
}

export default SimpleChart
