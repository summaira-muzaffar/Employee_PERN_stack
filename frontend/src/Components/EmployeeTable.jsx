import React from 'react'
import { MdDelete } from "react-icons/md";
import { FaRegEdit } from "react-icons/fa";
import EmployeeModal from './EmployeeModal';
import { useMutation } from '@tanstack/react-query';
import { backendUrl } from '../App';
import { queryClient } from '../utils/queryClients';
import toast from "react-hot-toast";

const roleStyles = {
  Developer: 'bg-violet-100 text-violet-700',
  Designer: 'bg-pink-100 text-pink-700',
  Manager: 'bg-amber-100 text-amber-700',
  HR: 'bg-emerald-100 text-emerald-700',
};

const EmployeeTable = ({ employees }) => {

  const mutation = useMutation({
    mutationFn: async (id) => {
      const response = await fetch(`${backendUrl}/${id}`, {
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
        toast.error(error.message);
      }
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
        <p className='text-4xl mb-3'>🌸</p>
        <p className='font-semibold text-rose-950'>No employee data available</p>
        <p className='text-sm text-rose-400 mt-1'>Add your first employee to see them here.</p>
      </div>
    )
  }

  return (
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
              <tr key={item.id} className='text-sm text-rose-950 border-t border-rose-50 transition hover:bg-rose-50/60'>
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
                      <button title='Edit employee' className='w-9 h-9 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center hover:bg-violet-200 hover:scale-105 transition'>
                        <FaRegEdit />
                      </button>
                    </EmployeeModal>
                    <button
                      title='Delete employee'
                      onClick={() => mutation.mutate(item.id)}
                      disabled={mutation.isPending}
                      className='w-9 h-9 rounded-full bg-rose-100 text-rose-500 flex items-center justify-center hover:bg-rose-200 hover:scale-105 transition disabled:opacity-50'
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
  )
}

export default EmployeeTable
