const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const logger = require('./utils/logger');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Request Logger
// Request Logger
app.use((req, res, next) => {
  logger.info(`${req.method} request to ${req.url}`);
  next();
});

// Supabase Client (Service Role)
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Supabase URL and Service Role Key are required.');
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Routes
app.get('/', (req, res) => {
  res.send('LEBS Backend is running and healthy!');
});

// Create User Endpoint
app.post('/api/users', async (req, res) => {
  const { email, password, role, firstName, lastName, department, registrationNumber, phone } = req.body;

  if (!email || !password || !role || !firstName || !lastName) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    // 1. Create User in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true // Auto-confirm for admin-created users
    });

    if (authError) throw authError;

    const userId = authData.user.id;
    let table = '';
    let profileData = {
      user_id: userId,
      first_name: firstName,
      last_name: lastName,
      phone_number: phone
    };

    // 2. Insert into specific role table
    if (role === 'student') {
      table = 'students';
      profileData = { ...profileData, department, registration_number: registrationNumber };
    } else if (role === 'lecturer') {
      table = 'lecturers';
      profileData = { ...profileData, department };
    } else if (role === 'admin') {
      table = 'admins';
    } else {
      // Rollback auth user creation if role is invalid (simplified)
      await supabase.auth.admin.deleteUser(userId);
      return res.status(400).json({ error: 'Invalid role' });
    }

    const { error: profileError } = await supabase
      .from(table)
      .insert([profileData]);

    if (profileError) {
      // Rollback auth user
      await supabase.auth.admin.deleteUser(userId);
      throw profileError;
    }

    res.status(201).json({ message: 'User created successfully', user: authData.user });

  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: error.message });
  }
});

// Error Handling Middleware
app.use((err, req, res, next) => {
  logger.error(err.message, { stack: err.stack });
  res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(port, () => {
  logger.info(`Server running on port ${port}`);
  console.log(`\n✅ BE: Server running on port ${port}`);
  console.log(`✅ BE: Test it by opening http://localhost:${port} in your browser\n`);
});
