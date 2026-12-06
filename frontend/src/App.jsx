import React, { useState, useEffect } from 'react';
import EmployeeTable from './Components/EmployeeTable';
import EmployeeModal from './Components/EmployeeModal';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { FaSearch, FaUsers } from "react-icons/fa";


// This relative path is perfect for Vercel.
// It will hit the Vite proxy locally, and the Vercel rewrite in production.
export const backendUrl = '/api/employee';


const App = () => {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");


  // Debounce logic
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);


    return () => clearTimeout(timer);
  }, [search]);


  // Fetch logic
  async function fetchEmployeeDetails() {
    const url = debouncedSearch
      ? `${backendUrl}/search?q=${encodeURIComponent(debouncedSearch)}`
      : backendUrl;


    const res = await fetch(url);
    const data = await res.json();


    if (!res.ok) {
      // Fallback in case the backend doesn't send data.error
      throw new Error(data.error || "Failed to fetch employees");
    }
    return data;
  }


  const { isPending, isError, data, error } = useQuery({
    queryKey: ["employee_details", debouncedSearch],
    queryFn: fetchEmployeeDetails,
    placeholderData: keepPreviousData,
  });


  return (
    <div className='min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-violet-100 p-4 sm:p-8'>
      <div className='max-w-5xl mx-auto space-y-6'>

        {/* Header card */}
        <div className='bg-white/90 backdrop-blur rounded-3xl shadow-lg shadow-rose-100 px-6 py-6 sm:px-8 flex flex-wrap items-center justify-between gap-4'>
          <div className='flex items-center gap-4'>
            <div className='w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-400 to-violet-400 text-white flex items-center justify-center text-xl shadow-md shadow-rose-200'>
              <FaUsers />
            </div>
            <div>
              <h1 className='text-2xl sm:text-3xl font-bold text-rose-950'>Employee Management</h1>
              <p className='text-sm text-rose-400'>Your lovely little team, all in one place</p>
            </div>
          </div>
          <EmployeeModal type='add'>
            <button className='px-6 py-3 rounded-full bg-gradient-to-r from-rose-400 to-pink-500 text-white font-semibold shadow-lg shadow-rose-200 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition'>
              + Add Employee
            </button>
          </EmployeeModal>
        </div>


        {/* Search Bar */}
        <div className='relative max-w-md'>
          <FaSearch className='absolute left-5 top-1/2 -translate-y-1/2 text-rose-300' />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className='w-full pl-12 pr-5 py-3 rounded-full bg-white shadow-md shadow-rose-100 outline-none focus:ring-2 focus:ring-rose-300 placeholder:text-rose-300 text-rose-950'
          />
        </div>


        {/* Dynamic Content Area */}
        <div>
          {/* 1. Loading State */}
          {isPending && (
            <div className="text-center py-12 text-rose-400 animate-pulse bg-white/70 rounded-3xl shadow-md shadow-rose-100">
              Loading employees...
            </div>
          )}


          {/* 2. Error State */}
          {isError && (
            <div className="text-center py-10 px-6 text-rose-600 bg-white rounded-3xl shadow-md shadow-rose-100 border border-rose-100">
              <p className="font-semibold">Couldn&apos;t load employees</p>
              <p className="text-sm mt-1">Error: {error.message}</p>
              <p className="text-sm text-rose-400 mt-2">Make sure your backend is running and DATABASE_URL is set.</p>
            </div>
          )}


          {/* 3. Success State */}
          {!isPending && !isError && (
            <EmployeeTable employees={data} />
          )}
        </div>

        <p className='text-center text-xs text-rose-300 pb-2'>Made with care · Employee PERN Stack</p>

      </div>
    </div>
  )
}


export default App;
