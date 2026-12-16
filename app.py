
from flask import Flask,render_template,request,g,redirect,url_for
import sqlite3

app=Flask(__name__)

def get_db():
    if hasattr(g,"db"):
        return g.db
    g.db=sqlite3.connect("students.db")
    return g.db

def init_db():
    conn=sqlite3.connect("students.db")
    cur=conn.cursor()
    cur.execute("CREATE TABLE IF NOT EXISTS students(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT,email TEXT,course TEXT)")
    conn.commit()
    conn.close()

@app.teardown_appcontext
def close_db(exception=None):
    if hasattr(g,"db"):
        g.db.close()

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/add",methods=["GET","POST"])
def add_student():
    if request.method=="GET":
        return render_template("add_student.html")
    else:
        name=request.form["name"]
        email=request.form["email"]
        course=request.form["course"]

        conn=get_db()
        cur=conn.cursor()
        cur.execute("INSERT INTO students(name,email,course) VALUES(?,?,?)",(name,email,course))
        conn.commit()

        return redirect(url_for("student_list"))

@app.route("/students")
def student_list():
    conn=get_db()
    cur=conn.cursor()
    cur.execute("SELECT * FROM students")
    students=cur.fetchall()
    return render_template("students.html",students=students)

@app.route("/update/<int:student_id>",methods=["GET","POST"])
def update_student(student_id):
    if request.method=="GET":
        return render_template("update_students.html")
    else:
        conn=get_db()
        cur=conn.cursor()
        course=request.form["course"]
        cur.execute("UPDATE students SET course=? WHERE id=?",(course,student_id))
        conn.commit()
        return redirect(url_for("student_list"))

@app.route("/delete/<int:student_id>",methods=["POST"])
def delete_student(student_id):
    conn=get_db()
    cur=conn.cursor()
    cur.execute("DELETE FROM students WHERE id=?",(student_id,))
    conn.commit()
    return redirect(url_for("student_list"))

if __name__=="__main__":
    init_db()
    app.run(debug=True)
