export const TableRow: React.FC<{
  name: string;
  resourceId: string;
  contributor: string;
  target: string;
  status: string;
  isEven: boolean;
}> = ({ name, resourceId, contributor, target, status, isEven }) => (
  <>
    {/* Desktop Layout */}
    <div className={`hidden md:flex items-center px-20 py-4 h-14 ${
      isEven ? "bg-white" : "bg-[#F9FAFB]"
    }`}>
      <div className="flex items-center text-sm font-helvetica w-full">
        <span className="w-32 text-xs font-bold text-[#2c2a29]">{name}</span>
        <span className="w-48 text-sm text-[#2c2a29] truncate overflow-hidden">{resourceId}</span>
        <span className="w-52 text-sm text-[#2c2a29]">{contributor}</span>
        <span className="w-44 text-sm text-[#2c2a29]">{target}</span>
        <div className="w-32">
          <span className="text-[#16A34A] text-sm font-medium">
            {status}
          </span>
        </div>
        <div className="w-12 flex items-center gap-2">
          <button className="flex items-center justify-center w-8 h-8 bg-[#16A34A] rounded-full hover:bg-[#15803D] transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" fill="white"/>
            </svg>
          </button>
          <button className="flex items-center justify-center w-8 h-8 bg-[#dc3f27] rounded-full hover:bg-[#b91c1c] transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" fill="white"/>
            </svg>
          </button>
        </div>
      </div>
    </div>

    {/* Mobile Layout */}
    <div className={`md:hidden p-4 space-y-3 ${
      isEven ? "bg-white" : "bg-[#F9FAFB]"
    }`}>
      <div className="flex justify-between items-start">
        <div className="space-y-2 flex-1">
          <div className="flex flex-col space-y-1">
            <span className="text-xs font-bold text-gray-600">Resource Type</span>
            <span className="text-sm font-bold text-[#2c2a29] font-helvetica">{name}</span>
          </div>
          <div className="flex flex-col space-y-1">
            <span className="text-xs font-bold text-gray-600">Name</span>
            <span className="text-sm text-[#2c2a29] break-all font-helvetica">{resourceId}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 ml-4">
          <button className="flex items-center justify-center w-8 h-8 bg-[#16A34A] rounded-full hover:bg-[#15803D] transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" fill="white"/>
            </svg>
          </button>
          <button className="flex items-center justify-center w-8 h-8 bg-[#dc3f27] rounded-full hover:bg-[#b91c1c] transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" fill="white"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col space-y-1">
          <span className="text-xs font-bold text-gray-600">Contributor</span>
          <span className="text-sm text-[#2c2a29] font-helvetica">{contributor}</span>
        </div>
        <div className="flex flex-col space-y-1">
          <span className="text-xs font-bold text-gray-600">Target Amount</span>
          <span className="text-sm text-[#2c2a29] font-helvetica">{target}</span>
        </div>
      </div>

      <div className="flex flex-col space-y-1">
        <span className="text-xs font-bold text-gray-600">Status</span>
        <span className="text-[#16A34A] text-sm font-medium w-fit">
          {status}
        </span>
      </div>
    </div>
  </>
);
