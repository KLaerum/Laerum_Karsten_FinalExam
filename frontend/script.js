async function searchStudent(event) {
    event.preventDefault();
    const name = document.getElementById('studentName').value;

    try {
        const response = await fetch('http://localhost:3000/find-student', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name })
        });

        if (response.status === 404) {
            alert("Cannot find the student.");
            return;
        }

        if (!response.ok) {
            alert("An error occurred while searching for the student.");
            return;
        }

        const student = await response.json();
        document.getElementById('resultTable').innerHTML = `
            <tr>
                <td>${student.name}</td>
                <td>${student.id}</td>
                <td>${student.phone}</td>
                <td>${student.zip}</td>
                <td><button type="button" onclick="deleteStudent('${encodeURIComponent(student.name)}')">Delete</button></td>
            </tr>
        `;
    } catch (error) {
        console.error("Error:", error);
        alert("An error occurred while searching for the student.");
    }
}

async function deleteStudent(encodedName) {
    const name = decodeURIComponent(encodedName);

    if (!confirm(`Delete student ${name}?`)) {
        return;
    }

    try {
        const response = await fetch('http://localhost:3000/delete-student', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name })
        });

        if (response.status === 404) {
            alert("Student not found or already deleted.");
            return;
        }

        if (!response.ok) {
            const error = await response.json();
            alert(`Error: ${error.error}`);
            return;
        }

        alert("Student deleted successfully.");
        document.getElementById('resultTable').innerHTML = '';
    } catch (error) {
        console.error("Error:", error);
        alert("An error occurred while deleting the student.");
    }
}

async function addStudent(event) {
    event.preventDefault();
    const name = document.getElementById('addName').value;
    const id = document.getElementById('addId').value;
    const phone = document.getElementById('addPhone').value;
    const zip = document.getElementById('addZip').value;
    const phoneRegex = /^\d{10}$/;
    const zipRegex = /^\d{5}$/;
    if (!phoneRegex.test(phone)) {
        alert("Please enter a valid 10-digit phone number (numbers only).");
        return;
    }

    if (!zipRegex.test(zip)) {
        alert("Please enter a valid 5-digit ZIP code.");
        return;
    }

    try {
        const response = await fetch('http://localhost:3000/add-student', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, id, phone, zip })
        });

        if (!response.ok) {
            const error = await response.json();
            alert(`Error: ${error.error}`);
            return;
        }

        alert("Student added successfully!");
        document.querySelector('form[onsubmit="addStudent(event)"]').reset();
    } catch (error) {
        console.error("Error:", error);
        alert("An error occurred while adding the student.");
    }
}
async function addCourse(event) {
    event.preventDefault();

    const classId = document.getElementById("classId").value.trim();
    const className = document.getElementById("className").value.trim();

    if (!classId || !className) {
        alert("Class ID and Class Name are required.");
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/add-course", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ classId, className })
        });

        if (!response.ok) {
            const error = await response.json();
            alert("Error: " + error.error);
            return;
        }

        alert("Course added successfully!");
        document.querySelector('form[onsubmit="addCourse(event)"]').reset();
        loadCourses(); // refresh the table
    } catch (err) {
        console.error(err);
        alert("An error occurred while adding the course.");
    }
}
async function loadCourses() {
    try {
        const response = await fetch("http://localhost:3000/courses");
        const courses = await response.json();

        const tbody = document.getElementById("coursesBody");
        tbody.innerHTML = ""; // Clear previous rows

        if (courses.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="3">No courses available.</td>
                </tr>
            `;
            return;
        }

        courses.forEach(course => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${course.classId}</td>
                <td>${course.className}</td>
                <td>
                    <button onclick="deleteCourse('${course.classId}')">Delete</button>
                </td>
            `;

            tbody.appendChild(row);
        });
    } catch (err) {
        console.error(err);
        alert("Error loading courses.");
    }
}


async function deleteCourse(classId) {
    try {
        const response = await fetch(`http://localhost:3000/delete-course/${classId}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            const error = await response.json();
            alert("Error: " + error.error);
            return;
        }

        loadCourses(); // refresh list
    } catch (err) {
        console.error(err);
        alert("Error deleting course.");
    }
}
async function loadStudentsDropdown() {
    const response = await fetch("http://localhost:3000/students");
    const students = await response.json();

    const studentSelect = document.getElementById("studentSelect");
    studentSelect.innerHTML = '<option value="">-- Select Student --</option>';

    students.forEach(s => {
        const option = document.createElement("option");
        option.value = s.id;
        option.textContent = `${s.name} (${s.id})`;
        studentSelect.appendChild(option);
    });
}
async function loadCoursesDropdown() {
    const response = await fetch("http://localhost:3000/courses");
    const courses = await response.json();

    const courseSelect = document.getElementById("courseSelect");
    courseSelect.innerHTML = '<option value="">-- Select Course --</option>';

    courses.forEach(c => {
        const option = document.createElement("option");
        option.value = c.classId;
        option.textContent = `${c.className} (${c.classId})`;
        courseSelect.appendChild(option);
    });
}
async function enrollStudent() {
    const studentId = document.getElementById("studentSelect").value;
    const classId = document.getElementById("courseSelect").value;

    if (!studentId || !classId) {
        alert("Please select both a student and a course.");
        return;
    }

    const response = await fetch("http://localhost:3000/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, classId })
    });

    const result = await response.json();
    alert(result.message);
}
async function loadListCourseDropdown() {
    const response = await fetch("http://localhost:3000/courses");
    const courses = await response.json();

    const select = document.getElementById("listCourseSelect");
    select.innerHTML = '<option value="">-- Select Course --</option>';

    courses.forEach(c => {
        const option = document.createElement("option");
        option.value = c.classId;
        option.textContent = `${c.className} (${c.classId})`;
        select.appendChild(option);
    });
}
async function listStudentsInCourse() {
    const classId = document.getElementById("listCourseSelect").value;

    if (!classId) {
        alert("Please select a course.");
        return;
    }

    const response = await fetch(`http://localhost:3000/enrollments/${classId}`);
    const students = await response.json();

    const tbody = document.getElementById("studentsInCourseBody");
    tbody.innerHTML = "";

    if (students.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4">No students enrolled in this course.</td>
            </tr>
        `;
        return;
    }

    students.forEach(s => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${s.name}</td>
            <td>${s.id}</td>
            <td>${s.phone}</td>
            <td>${s.zip}</td>
        `;
        tbody.appendChild(row);
    });
}
window.onload = function() {
    loadCourses();
    loadStudentsDropdown();
    loadCoursesDropdown();
    loadListCourseDropdown();
};


