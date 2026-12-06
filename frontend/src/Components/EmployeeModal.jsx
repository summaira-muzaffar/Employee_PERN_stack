import React, { useState } from 'react'
import { createPortal } from 'react-dom';
import { backendUrl } from '../App'; import { authFetch } from '../utils/auth';
import { queryClient } from '../utils/queryClients'
import { useMutation } from '@tanstack/react-query';
import toast from "react-hot-toast";


const EmployeeModal = ({ children, type = "add", data }) => {
  const [open, setOpen] = useState(false);

  const [info, setInfo] = useState(
    type === "add" ? { name: "", email: "", age: "", salary: "", role: "" } : data
  );

  const handleChanges = (e) => {
    const { name, value, type } = e.target;
    setInfo((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  const addMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await authFetch(backendUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error);
      }
      return result;
    },
    onSuccess: () => {
      toast.success("Employee added successfully")
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ["employee_details"] })
    },
    onError: (err) => {
      toast.error(err.message)
    }
  });

  const updateMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await authFetch(`${backendUrl}/${payload.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error);
      }
      return result;
    },
    onSuccess: () => {
      toast.success("Employee updated successfully")
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ["employee_details"] })
    },
    onError: (err) => {
      toast.error(err.message)
    }
  });

  const handleFormSubmission = (e) => {
    e.preventDefault();
    const required = ["name", "email", "salary", "role"];
    for (const field of required) {
      if (!info[field]?.toString().trim()) {
        return toast.error(`${field} is required`);
      }
    }
    type === "add" ? addMutation.mutate(info) : updateMutation.mutate(info);
  };

  return (
    <div>
      <div
        className='inline-block'
        onClick={() => {
          setInfo(type === "add" ? { name: "", email: "", age: "", salary: "", role: "" } : data);
          setOpen(true);
        }}
      >
        {children}
      </div>
      {open && createPortal(
        <div className='fixed inset-0 z-50 overflow-y-auto'>
          <div className='flex min-h-full items-center justify-center p-4'>
            <div onClick={() => setOpen(false)} className='fixed inset-0 bg-rose-950/40 backdrop-blur-sm' />
            <div className='relative w-full max-w-md rounded-3xl bg-white shadow-2xl shadow-rose-200 overflow-hidden'>
              <div className='flex items-center justify-between px-6 py-5 bg-gradient-to-r from-rose-400 to-violet-400 text-white'>
                <div>
                  <h2 className='text-xl font-bold'>{type === "add" ? "Add Employee" : "Update Employee"}</h2>
                  <p className='text-xs text-white/80'>{type === "add" ? "Welcome a new face to the team" : "Keep their details up to date"}</p>
                </div>
                <button onClick={() => setOpen(false)} className='w-9 h-9 shrink-0 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center text-xl'>×</button>
              </div>
              <div className='space-y-4 p-6'>
                {[
                  { label: "Name", name: "name" },
                  { label: "Email", name: "email" },
                  { label: "Age", name: "age", type: "number" },
                  { label: "Salary", name: "salary" },
                ].map((field) => (
                  <div key={field.name}>
                    <label className='block text-sm font-semibold text-rose-950 mb-1'>{field.label}</label>
                    <input
                      type={field.type || "text"}
                      name={field.name}
                      value={info[field.name]}
                      onChange={handleChanges}
                      className='w-full px-4 py-2.5 rounded-2xl bg-rose-50/60 border border-rose-100 outline-none focus:ring-2 focus:ring-rose-300 text-rose-950'
                    />
                  </div>
                ))}
                <div>
                  <label className='block text-sm font-semibold text-rose-950 mb-1'>Role</label>
                  <select
                    value={info.role}
                    onChange={(e) => setInfo((prev) => ({
                      ...prev, role: e.target.value
                    }))}
                    className='w-full px-4 py-2.5 rounded-2xl bg-rose-50/60 border border-rose-100 outline-none focus:ring-2 focus:ring-rose-300 text-rose-950'
                  >
                    <option value="">Select Role</option>
                    <option value="Developer">Developer</option>
                    <option value="Manager">Manager</option>
                    <option value="Sales">Sales</option>
                    <option value="Admin">Admin</option>
                    <option value="Intern">Intern</option>
                  </select>
                </div>
                <div className='flex gap-3 pt-2'>
                  <button onClick={() => setOpen(false)} className='flex-1 py-3 rounded-full bg-rose-100 text-rose-600 font-semibold hover:bg-rose-200 transition'>Cancel</button>
                  <button onClick={handleFormSubmission} className='flex-1 py-3 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-white font-semibold hover:opacity-90 transition shadow-lg shadow-rose-200'>
                    {type === "add" ? "ADD" : "Update"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}

export default EmployeeModal
