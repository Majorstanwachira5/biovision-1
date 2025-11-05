import type React from "react"
import { AnimatedNumber } from "@/components/ui/AnimatedNumber"

interface StatCardProps {
  title: string
  value: string | number
  change: string
  bgColor: string
  icon?: React.ReactNode
  delay?: number
}

export interface StatCardData {
  title: string
  value: string
  change: string
  bgColor: string
  icon?: React.ReactNode
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, change, bgColor, icon, delay = 0 }) => (
  <div
    className={`flex w-full min-w-[200px] h-[136px] p-[12px_12px_20px] flex-col justify-center items-start gap-[16px] rounded-[10px] border border-[#2C2A29]/10 ${bgColor} shadow-[1px_6px_10px_0px_rgba(0,0,0,0.04)] transition-all duration-200 hover:shadow-[1px_8px_15px_0px_rgba(0,0,0,0.08)] hover:scale-[1.02] cursor-pointer`}
  >
    <div className="flex items-center justify-between w-full">
      <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">{title}</div>
      {icon && <div className="text-[#2C2A29] opacity-60">{icon}</div>}
    </div>
    <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">
      {typeof value === 'number' ? (
        <AnimatedNumber 
          value={value} 
          delay={delay} 
          duration={1800}
          className=""
          formatNumber={true}
        />
      ) : (
        value
      )}
    </div>
    <div className="text-[#10B981] font-helvetica text-[16px] font-normal leading-[24px]">{change}</div>
  </div>
)
