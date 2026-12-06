require('dotenv').config();
const express = require('express');

const cors = require('cors');

const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());const bcrypt=require("bcryptjs");const jwt=require("jsonwebtoken");const JWT_SECRET=process.env.JWT_SECRET||"dev-only-secret";function auth(req,res,next){const t=(req.headers.authorization||"").replace("Bearer ","");if(!t)return res.status(401).json({error:"Please log in"});try{req.user=jwt.verify(t,JWT_SECRET);next()}catch{return res.status(401).json({error:"Session expired, please log in again"})}}app.post("/api/auth/register",async(req,res)=>{const email=String(req.body.email||"").trim().toLowerCase();const password=String(req.body.password||"");if(!email.includes("@")||password.length<8)return res.status(400).json({error:"Enter a valid email and a password of at least 8 characters"});try{if(await prisma.user.findUnique({where:{email}}))return res.status(409).json({error:"An account with this email already exists"});const user=await prisma.user.create({data:{email,password_hash:await bcrypt.hash(password,10)}});res.status(201).json({token:jwt.sign({id:user.id,email:user.email},JWT_SECRET,{expiresIn:"7d"}),user:{id:user.id,email:user.email}})}catch(e){console.error(e);res.status(500).json({error:"Could not create account"})}});app.post("/api/auth/login",async(req,res)=>{const email=String(req.body.email||"").trim().toLowerCase();const password=String(req.body.password||"");try{const user=await prisma.user.findUnique({where:{email}});if(!user||!(await bcrypt.compare(password,user.password_hash)))return res.status(401).json({error:"Invalid email or password"});res.json({token:jwt.sign({id:user.id,email:user.email},JWT_SECRET,{expiresIn:"7d"}),user:{id:user.id,email:user.email}})}catch(e){console.error(e);res.status(500).json({error:"Could not log in"})}});

// GET ALL
app.get('/api/employee', auth, async (req, res) => {
  try {
    const employees = await prisma.employee_details.findMany();
    res.json(employees);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});

// SEARCH
app.get('/api/employee/search', auth, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      const allEmployees = await prisma.employee_details.findMany();
      return res.json(allEmployees);
    }

    const employees = await prisma.employee_details.findMany({
      where: {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { email: { contains: q, mode: 'insensitive' } }
        ]
      }
    });
    res.json(employees);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to search employees' });
  }
});

// ADD
app.post('/api/employee', auth, async (req, res) => {
  try {
    const { name, email, age, role, salary } = req.body; 
    const newEmployee = await prisma.employee_details.create({
      data: {
        name,
        email,
        age: parseInt(age),
        role,
        salary: parseFloat(salary)
      }
    });
    res.status(201).json(newEmployee);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create employee. Check unique email or valid role.' });
  }
});

// UPDATE
app.put('/api/employee/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, age, role, salary } = req.body;
    const updatedEmployee = await prisma.employee_details.update({
      where: { id: parseInt(id) },
      data: {
        name,
        email,
        age: parseInt(age),
        role,
        salary: parseFloat(salary)
      }
    });
    res.json(updatedEmployee);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update employee' });
  }
});

// DELETE
app.delete('/api/employee/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.employee_details.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete employee' });
  }
});

// Local server start
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

// Vercel ke liye export (Zaroori hai)
module.exports = app;
