const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const DATA_FILE = path.join(__dirname, 'students.json');

async function loadStudents() {
    try {
        const data = await fs.promises.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            return [];
        }
        console.error('Error reading students file:', error);
        return [];
    }
}

async function saveStudents(students) {
    try {
        await fs.promises.writeFile(DATA_FILE, JSON.stringify(students, null, 2), 'utf8');
    } catch (error) {
        console.error('Error writing students file:', error);
        throw error;
    }
}

// Endpoint to search for a student by name
app.post('/find-student', async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) {
            return res.status(400).send({ error: 'Student name is required' });
        }

        const students = await loadStudents();
        const student = students.find((item) => item.name === name);
        if (!student) {
            return res.status(404).send({ error: 'Student not found' });
        }

        res.send(student);
    } catch (error) {
        console.error('Error finding student:', error);
        res.status(500).send({ error: 'Internal server error' });
    }
});

// Endpoint to save a student
app.post('/add-student', async (req, res) => {
    try {
        const { name, id, phone, zip } = req.body;
        if (!name || !id || !phone || !zip) {
            return res.status(400).send({ error: 'All fields (name, id, phone, zip) are required' });
        }

        const students = await loadStudents();
        const newStudent = { name, id, phone, zip };
        students.push(newStudent);
        await saveStudents(students);

        res.status(201).send({ message: 'Student added successfully', student: newStudent });
    } catch (error) {
        console.error('Error adding student:', error);
        res.status(500).send({ error: 'Internal server error' });
    }
});

// Endpoint to delete a student by name
app.post('/delete-student', async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) {
            return res.status(400).send({ error: 'Student name is required' });
        }

        const students = await loadStudents();
        const index = students.findIndex((item) => item.name === name);
        if (index === -1) {
            return res.status(404).send({ error: 'Student not found' });
        }

        const deletedStudent = students.splice(index, 1)[0];
        await saveStudents(students);

        res.send({ message: 'Student deleted successfully', student: deletedStudent });
    } catch (error) {
        console.error('Error deleting student:', error);
        res.status(500).send({ error: 'Internal server error' });
    }
});
app.post("/add-course", (req, res) => {
    const { classId, className } = req.body;

    if (!classId || !className) {
        return res.status(400).json({ error: "Class ID and Class Name required" });
    }

    const courses = JSON.parse(fs.readFileSync("courses.json"));
    courses.push({ classId, className });
    fs.writeFileSync("courses.json", JSON.stringify(courses, null, 2));

    res.json({ message: "Course added successfully" });
});

app.get("/courses", (req, res) => {
    const courses = JSON.parse(fs.readFileSync("courses.json"));
    res.json(courses);
});
app.delete("/delete-course/:classId", (req, res) => {
    const classId = req.params.classId;

    let courses = JSON.parse(fs.readFileSync("courses.json"));

    const updated = courses.filter(c => c.classId !== classId);

    if (updated.length === courses.length) {
        return res.status(404).json({ error: "Course not found" });
    }

    fs.writeFileSync("courses.json", JSON.stringify(updated, null, 2));

    res.json({ message: "Course deleted successfully" });
});
app.post("/enroll", (req, res) => {
    const { studentId, classId } = req.body;

    const enrollments = JSON.parse(fs.readFileSync("enrollments.json"));
    enrollments.push({ studentId, classId });

    fs.writeFileSync("enrollments.json", JSON.stringify(enrollments, null, 2));

    res.json({ message: "Student enrolled successfully!" });
});
app.get("/students", async (req, res) => {
    const students = await loadStudents();
    res.json(students);
});
app.get("/enrollments/:classId", async (req, res) => {
    const classId = req.params.classId;

    const enrollments = JSON.parse(fs.readFileSync("enrollments.json"));
    const students = await loadStudents();

    const enrolledStudents = enrollments
        .filter(e => e.classId === classId)
        .map(e => students.find(s => s.id === e.studentId))
        .filter(s => s); // remove nulls

    res.json(enrolledStudents);
});

// Start the server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
