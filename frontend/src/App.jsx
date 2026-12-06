import React, { useState, useEffect } from 'react';
import EmployeeTable from './Components/EmployeeTable';
import EmployeeModal from './Components/EmployeeModal';
import Auth from './pages/Auth';
import { authFetch, clearToken } from './utils/auth';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { FaSearch, FaUsers, FaBuilding, FaStar } from "react-icons/fa";


// This relative path is perfect for Vercel.
// It will hit the Vite proxy locally, and the Vercel rewrite in production.
export const backendUrl = '/api/employee';


const App = () => {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('employee-hub-user') || 'null'); } catch { return null; } });
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [sort, setSort] = useState("newest");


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


    const res = await authFetch(url);
    if (res.status === 401) { localStorage.removeItem('employee-hub-user'); setUser(null); return []; }
    const data = await res.json();


    if (!res.ok) {
      // Fallback in case the backend doesn't send data.error
      throw new Error(data.error || "Failed to fetch employees");
    }
    return data;
  }


  // The full list, used for the stats row. It shares the cache with the
  // unfiltered list query above, so it does not fetch twice.
  async function fetchAllEmployees() {
    const res = await authFetch(backendUrl);
    if (res.status === 401) { localStorage.removeItem('employee-hub-user'); setUser(null); return []; }
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to fetch employees");
    }
    return data;
  }


  const { isPending, isError, data, error } = useQuery({
    queryKey: ["employee_details", debouncedSearch],
    queryFn: fetchEmployeeDetails,    enabled: !!user,
    placeholderData: keepPreviousData,
  });

  const { data: allEmployees = [] } = useQuery({
    queryKey: ["employee_details", ""],
    queryFn: fetchAllEmployees, enabled: !!user,
  });


  const employees = data || [];
  const roles = [...new Set(allEmployees.map((e) => e.role).filter(Boolean))].sort();

  const visibleEmployees = employees
    .filter((e) => roleFilter === "all" || e.role === roleFilter)
    .slice()
    .sort((a, b) => {
      if (sort === "name-asc") return (a.name || "").localeCompare(b.name || "");
      if (sort === "name-desc") return (b.name || "").localeCompare(a.name || "");
      if (sort === "oldest") return a.id - b.id;
      return b.id - a.id; // Newest first. ids rise in creation order, as the model has no date field.
    });

  const totalEmployees = allEmployees.length;
  const departmentCount = new Set(allEmployees.map((e) => e.role).filter(Boolean)).size;
  const newestEmployee = [...allEmployees].sort((a, b) => b.id - a.id)[0];

  const isFiltered = debouncedSearch.trim() !== "" || roleFilter !== "all";
  const clearFilters = () => {
    setSearch("");
    setRoleFilter("all");
  };

  if (!user) return <Auth onAuth={(u) => { localStorage.setItem('employee-hub-user', JSON.stringify(u)); setUser(u); }} />;
  return (
    <div className='min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-violet-100 p-4 sm:p-8'>
    {/* auth gate moved above return */}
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
          <div className='flex items-center gap-3'>
        <span className='text-sm text-rose-400 hidden sm:block'>Signed in as <span className='font-semibold text-rose-950'>{user.email}</span></span>
        <button type='button' onClick={() => { clearToken(); localStorage.removeItem('employee-hub-user'); setUser(null); }} className='px-4 py-2.5 rounded-full bg-white border border-rose-200 text-rose-600 font-semibold text-sm hover:bg-rose-50 transition shadow-sm'>Log out</button>
      </div>
      <EmployeeModal type='add'>
            <button className='px-6 py-3 rounded-full bg-gradient-to-r from-rose-400 to-pink-500 text-white font-semibold shadow-lg shadow-rose-200 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition'>
              + Add Employee
            </button>
          </EmployeeModal>
        </div>


        {/* Stats row */}
        <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
          <div className='bg-white/90 rounded-3xl shadow-lg shadow-rose-100 px-5 py-4 flex items-center gap-4'>
            <div className='w-11 h-11 rounded-2xl bg-rose-100 text-rose-500 flex items-center justify-center text-lg shrink-0'><FaUsers /></div>
            <div>
              <p className='text-2xl font-bold text-rose-950 leading-none'>{totalEmployees}</p>
              <p className='text-xs text-rose-400 mt-1'>Total employees</p>
            </div>
          </div>
          <div className='bg-white/90 rounded-3xl shadow-lg shadow-rose-100 px-5 py-4 flex items-center gap-4'>
            <div className='w-11 h-11 rounded-2xl bg-violet-100 text-violet-500 flex items-center justify-center text-lg shrink-0'><FaBuilding /></div>
            <div>
              <p className='text-2xl font-bold text-rose-950 leading-none'>{departmentCount}</p>
              <p className='text-xs text-rose-400 mt-1'>Departments</p>
            </div>
          </div>
          <div className='bg-white/90 rounded-3xl shadow-lg shadow-rose-100 px-5 py-4 flex items-center gap-4'>
            <div className='w-11 h-11 rounded-2xl bg-amber-100 text-amber-500 flex items-center justify-center text-lg shrink-0'><FaStar /></div>
            <div className='min-w-0'>
              <p className='text-lg font-bold text-rose-950 leading-tight truncate'>{newestEmployee ? newestEmployee.name : '—'}</p>
              <p className='text-xs text-rose-400 mt-1'>Newest employee</p>
            </div>
          </div>
        </div>


        {/* Search, filter and sort */}
        <div className='flex flex-wrap items-center gap-3'>
          <div className='relative flex-1 min-w-[220px]'>
            <FaSearch className='absolute left-5 top-1/2 -translate-y-1/2 text-rose-300' />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className='w-full pl-12 pr-5 py-3 rounded-full bg-white shadow-md shadow-rose-100 outline-none focus:ring-2 focus:ring-rose-300 placeholder:text-rose-300 text-rose-950'
            />
          </div>
          <select
            aria-label='Filter by role'
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className='py-3 px-5 rounded-full bg-white shadow-md shadow-rose-100 outline-none focus:ring-2 focus:ring-rose-300 text-rose-950 text-sm font-semibold cursor-pointer'
          >
            <option value="all">All roles</option>
            {roles.map((role) => (
              <option key={role} value={role}>{role}</option>
            ))}
          </select>
          <select
            aria-label='Sort employees'
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className='py-3 px-5 rounded-full bg-white shadow-md shadow-rose-100 outline-none focus:ring-2 focus:ring-rose-300 text-rose-950 text-sm font-semibold cursor-pointer'
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name-asc">Name A–Z</option>
            <option value="name-desc">Name Z–A</option>
          </select>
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
            <EmployeeTable employees={visibleEmployees} isFiltered={isFiltered} onClearFilters={clearFilters} />
          )}
        </div>

        <p className='text-center text-xs text-rose-300 pb-2'>Made with care · Employee PERN Stack</p>

      </div>
    </div>
  )
}


export default App;
