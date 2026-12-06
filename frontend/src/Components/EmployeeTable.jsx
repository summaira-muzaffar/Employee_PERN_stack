import React, { useState } from 'react'
import { createPortal } from 'react-dom';
import { MdDelete } from "react-icons/md";
import { FaRegEdit, FaSearch, FaUsers } from "react-icons/fa";
import EmployeeModal from './EmployeeModal';
import { useMutation } from '@tanstack/react-query';
import { backendUrl } from '../App'; import { authFetch } from '../utils/auth';
import { queryClient } from '../utils/queryClients';
import toast from "react-hot-toast";

const roleStyles = {
  Developer: 'bg-violet-100 text-violet-700',
  Designer: 'bg-pink-100 text-pink-700',
  Manager: 'bg-amber-100 text-amber-700',
  HR: 'bg-emerald-100 text-emerald-700',
};

const EmployeeTable = ({ employees, isFiltered = false, onClearFilters }) => {
  const [pendingDelete, setPendingDelete] = useState(null);
  const mutation = useMutation({
    mutationFn: async (id) => {
      const response = await authFetch(`${backendUrl}/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" }
      });
      const results = await response.json();
      if (!response.ok) throw new Error(results.error)
      return results
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["employee_details"] });
      const previousData = queryClient.getQueriesData({ queryKey: ["employee_details"] });
      queryClient.setQueriesData({ queryKey: ["employee_details"] }, (old) =>
        old ? old.filter((emp) => emp.id !== id) : old
      );
      return { previousData };
    },
    onError: (error, id, context) => {
      if (context?.previousData) {
        context.previousData.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
      toast.error(error.message);
    },
    onSuccess: () => {
      toast.success("Employee deleted");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["employee_details"] });
    },
  })

  if (!employees?.length) {
    return (
      <div className='bg-white rounded-3xl shadow-lg shadow-rose-100 text-center py-14 px-6'>
        {isFiltered ? (
          <>
            <FaSearch className='text-3xl text-rose-300 mx-auto mb-3' />
            <p className='font-semibold text-rose-950'>No employees match your search</p>
            <p className='text-sm text-rose-400 mt-1'>Try a different name, email or role.</p>
            <button onClick={onClearFilters} className='mt-5 px-6 py-2.5 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-white text-sm font-semibold shadow-lg shadow-rose-200 hover:opacity-90 transition'>
              Clear search and filters
            </button>
          </>
        ) : (
          <>
            <FaUsers className='text-3xl text-rose-300 mx-auto mb-3' />
            <p className='font-semibold text-rose-950'>No employee data available</p>
            <p className='text-sm text-rose-400 mt-1'>Add your first employee to see them here.</p>
          </>
        )}
      </div>
    )
  }

  return (
    <>
      <div className='bg-white rounded-3xl shadow-lg shadow-rose-100 overflow-hidden'>
        <div className='w-full overflow-x-auto'>
          <table className='w-full'>
            <thead>
              <tr className='text-left text-sm text-white bg-gradient-to-r from-rose-400 to-violet-400'>
                <th className='py-4 px-5 font-semibold'>ID</th>
                <th className='py-4 px-5 font-semibold'>Name</th>
                <th className='py-4 px-5 font-semibold'>Email</th>
                <th className='py-4 px-5 font-semibold'>Age</th>
                <th className='py-4 px-5 font-semibold'>Role</th>
                <th className='py-4 px-5 font-semibold'>Salary</th>
                <th className='py-4 px-5 font-semibold text-right'>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((item) => (
                <tr key={item.id} className='text-sm text-rose-950 border-t border-rose-50 transition hover:bg-rose-50'>
                  <td className='py-4 px-5 text-rose-400 font-semibold'>{item.id}</td>
                  <td className='py-4 px-5 font-semibold'>{item.name}</td>
                  <td className='py-4 px-5 text-rose-500'>{item.email}</td>
                  <td className='py-4 px-5'>{item.age}</td>
                  <td className='py-4 px-5'>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${roleStyles[item.role] || 'bg-sky-100 text-sky-700'}`}>
                      {item.role}
                    </span>
                  </td>
                  <td className='py-4 px-5 font-semibold'>{item.salary != null ? `$${Number(item.salary).toLocaleString()}` : '—'}</td>
                  <td className='py-4 px-5'>
                    <div className='flex items-center justify-end gap-2'>
                      <EmployeeModal data={item} type='update'>
                        <button title='Edit employee' className='w-9 h-9 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center hover:bg-violet-200 transition'>
                          <FaRegEdit />
                        </button>
                      </EmployeeModal>
                      <button
                        title='Delete employee'
                        onClick={() => setPendingDelete(item)}
                        disabled={mutation.isPending}
                        className='w-9 h-9 rounded-full bg-rose-100 text-rose-500 flex items-center justify-center hover:bg-rose-200 transition disabled:opacity-50'
                      >
                        <MdDelete />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {pendingDelete && createPortal(
        <div className='fixed inset-0 z-50 overflow-y-auto'>
          <div className='flex min-h-full items-center justify-center p-4'>
            <div onClick={() => setPendingDelete(null)} className='fixed inset-0 bg-rose-950/40 backdrop-blur-sm' />
            <div className='relative w-full max-w-sm rounded-3xl bg-white shadow-2xl shadow-rose-200 p-6 text-center'>
              <h3 className='text-lg font-bold text-rose-950'>Delete {pendingDelete.name}?</h3>
              <p className='text-sm text-rose-400 mt-1'>This will permanently remove this employee. You can&apos;t undo it.</p>
              <div className='flex gap-3 mt-6'>
                <button onClick={() => setPendingDelete(null)} className='flex-1 py-3 rounded-full bg-rose-100 text-rose-600 font-semibold hover:bg-rose-200 transition'>Cancel</button>
                <button
                  onClick={() => { mutation.mutate(pendingDelete.id); setPendingDelete(null); }}
                  disabled={mutation.isPending}
                  className='flex-1 py-3 rounded-full bg-gradient-to-r from-rose-500 to-red-500 text-white font-semibold hover:opacity-90 transition shadow-lg shadow-rose-200 disabled:opacity-50'
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}

export default EmployeeTable
