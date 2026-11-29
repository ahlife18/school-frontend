const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const cors = require('cors');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before starting the API.');
}

const supabase = createClient(supabaseUrl, serviceRoleKey);
const app = express();
app.use(cors());
app.use(express.json());

function requiredSchoolId(value) {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function toApiStudent(student) {
  return {
    id: student.id,
    name: student.name,
    class: student.class,
    rollNo: student.roll_no,
    attendance: student.attendance || {},
  };
}

app.post('/api/students', async (req, res) => {
  try {
    const { name, class: className, rollNo } = req.body;
    const schoolId = requiredSchoolId(req.body.schoolId);
    if (!schoolId || !name || !className || !Number.isInteger(rollNo)) {
      return res.status(400).json({ error: 'schoolId, name, class, and integer rollNo are required.' });
    }

    const { data, error } = await supabase
      .from('students')
      .insert({
        school_id: schoolId,
        name,
        class: className,
        roll_no: rollNo,
        attendance: {},
      })
      .select('id')
      .single();
    if (error) throw error;
    res.status(201).json({ message: 'Student added', id: data.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/students', async (req, res) => {
  try {
    const schoolId = requiredSchoolId(req.query.schoolId);
    if (!schoolId) {
      return res.status(400).json({ error: 'schoolId is required.' });
    }

    const { data, error } = await supabase
      .from('students')
      .select('id, name, class, roll_no, attendance')
      .eq('school_id', schoolId);
    if (error) throw error;
    res.json(data.map(toApiStudent));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/attendance', async (req, res) => {
  try {
    const { studentId, date, status } = req.body;
    const schoolId = requiredSchoolId(req.body.schoolId);
    if (!schoolId || !studentId || !date || !['present', 'absent'].includes(status)) {
      return res.status(400).json({ error: 'schoolId, studentId, date, and a valid status are required.' });
    }

    const { data: student, error: lookupError } = await supabase
      .from('students')
      .select('attendance')
      .eq('id', studentId)
      .eq('school_id', schoolId)
      .maybeSingle();
    if (lookupError) throw lookupError;
    if (!student) {
      return res.status(404).json({ error: 'Student not found.' });
    }

    const { error } = await supabase
      .from('students')
      .update({ attendance: { ...student.attendance, [date]: status } })
      .eq('id', studentId)
      .eq('school_id', schoolId);
    if (error) throw error;
    res.json({ message: 'Attendance marked' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));