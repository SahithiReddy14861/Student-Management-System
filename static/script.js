
let editingStudentId=null;

// POST API
document.getElementById("studentForm").addEventListener("submit",function(event){

    event.preventDefault();

    let form=document.getElementById("studentForm");
    let data=new FormData(form);

    let student={
        name:data.get("name"),
        email:data.get("email"),
        course:data.get("course")
    };

    fetch("/api/students",{
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        body:JSON.stringify(student)
    })
    .then(function(response){
        return response.json();
    })
    .then(function(data){

        document.getElementById("result").innerText=data.message;

        form.reset();

        let table=document.getElementById("studentTable");
        let row=document.createElement("tr");

        row.dataset.studentId=data.student.id;

        row.innerHTML=`
            <td>${data.student.id}</td>
            <td>${data.student.name}</td>
            <td>${data.student.email}</td>
            <td>${data.student.course}</td>
            <td>
                <button onclick="updateStudent(${data.student.id})">Update</button>
                <button onclick="deleteStudent(${data.student.id})">Delete</button>
            </td>
        `;

        table.appendChild(row);

    })
    .catch(function(error){
        console.log(error);
    });

});

// GET API
fetch("/api/students",{method:"GET"})
.then(function(response){
    return response.json();
})
.then(function(data){

    let table=document.getElementById("studentTable");

    data.forEach(function(student){

        let row=document.createElement("tr");

        row.dataset.studentId=student[0];

        row.innerHTML=`
            <td>${student[0]}</td>
            <td>${student[1]}</td>
            <td>${student[2]}</td>
            <td>${student[3]}</td>
            <td>
                <button onclick="updateStudent(${student[0]})">Update</button>
                <button onclick="deleteStudent(${student[0]})">Delete</button>
            </td>
        `;

        table.appendChild(row);

    });

});

// Display Edit Form
function updateStudent(studentId){

    editingStudentId=studentId;

    let row=document.querySelector(`[data-student-id="${studentId}"]`);

    let currentCourse=row.cells[3].innerText;

    document.getElementById("editCourse").value=currentCourse;

    document.getElementById("editSection").style.display="block";

    document.getElementById("editResult").innerText="";

}

// PUT API
document.getElementById("editForm").addEventListener("submit",function(event){

    event.preventDefault();

    let course=document.getElementById("editCourse").value;

    fetch(`/api/students/${editingStudentId}`,{
        method:"PUT",
        headers:{
            "Content-Type":"application/json"
        },
        body:JSON.stringify({
            course:course
        })
    })
    .then(function(response){
        return response.json().then(function(data){

            if(!response.ok){
                throw new Error(data.message);
            }

            return data;
        });
    })
    .then(function(data){

        let row=document.querySelector(`[data-student-id="${editingStudentId}"]`);

        row.cells[3].innerText=course;

        document.getElementById("editResult").innerText=data.message;

        document.getElementById("editSection").style.display="none";

        editingStudentId=null;

    })
    .catch(function(error){
        document.getElementById("editResult").innerText=error.message;
    });

});

// Cancel Edit
function cancelEdit(){

    document.getElementById("editSection").style.display="none";

    editingStudentId=null;

}

// DELETE API
function deleteStudent(studentId){

    if(!confirm("Are you sure you want to delete this student?")){
        return;
    }

    fetch(`/api/students/${studentId}`,{
        method:"DELETE"
    })
    .then(function(response){
        return response.json();
    })
    .then(function(data){

        let row=document.querySelector(`[data-student-id="${studentId}"]`);

        if(row){
            row.remove();
        }

        document.getElementById("result").innerText=data.message;
    });

}
