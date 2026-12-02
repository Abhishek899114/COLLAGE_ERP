from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3

app = Flask(__name__)
CORS(app)  # Isse HTML file backend se connect ho payegi

DATABASE = 'vcp_erp.db'

def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

# Database tables create karne ke liye function
def init_db():
    conn = get_db_connection()
    # Admin table
    conn.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
    ''')
    # Staff table
    conn.execute('''
        CREATE TABLE IF NOT EXISTS employees (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            dept TEXT NOT NULL,
            role TEXT NOT NULL,
            salary INTEGER NOT NULL,
            email TEXT NOT NULL
        )
    ''')
    
    # Default Admin account insert karna agar table khali ho
    try:
        conn.execute("INSERT INTO users (username, password) VALUES (?, ?)", ('admin', 'admin123'))
    except sqlite3.IntegrityError:
        pass  # Agar pehle se hai to skip karein
        
    conn.commit()
    conn.close()

# 1. Admin Login API
@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    conn = get_db_connection()
    user = conn.execute('SELECT * FROM users WHERE username = ? AND password = ?', (username, password)).fetchone()
    conn.close()
    
    if user:
        return jsonify({"success": True, "message": "Login successful!"})
    return jsonify({"success": False, "message": "Invalid username or password!"}), 401

# 2. Admin Register API
@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    conn = get_db_connection()
    try:
        conn.execute('INSERT INTO users (username, password) VALUES (?, ?)', (username, password))
        conn.commit()
        return jsonify({"success": True, "message": "Account created successfully!"})
    except sqlite3.IntegrityError:
        return jsonify({"success": False, "message": "Username already taken!"}), 400
    finally:
        conn.close()

# 3. Get All Staff API
@app.route('/api/employees', methods=['GET'])
def get_employees():
    conn = get_db_connection()
    rows = conn.execute('SELECT * FROM employees').fetchall()
    conn.close()
    
    employees = [dict(row) for row in rows]
    return jsonify(employees)

# 4. Add or Update Staff API
@app.route('/api/employees', methods=['POST'])
def save_employee():
    data = request.json
    emp_id = int(data.get('id', -1))
    name = data.get('name')
    dept = data.get('dept')
    role = data.get('role')
    salary = data.get('salary')
    email = data.get('email')
    
    conn = get_db_connection()
    if emp_id == -1:
        # Add New
        conn.execute('INSERT INTO employees (name, dept, role, salary, email) VALUES (?, ?, ?, ?, ?)',
                     (name, dept, role, salary, email))
        message = "Staff record saved successfully!"
    else:
        # Update Existing
        conn.execute('UPDATE employees SET name=?, dept=?, role=?, salary=?, email=? WHERE id=?',
                     (name, dept, role, salary, email, emp_id))
        message = "Staff record updated successfully!"
        
    conn.commit()
    conn.close()
    return jsonify({"success": True, "message": message})

# 5. Delete Staff API
@app.route('/api/employees/<int:emp_id>', methods=['DELETE'])
def delete_employee(emp_id):
    conn = get_db_connection()
    conn.execute('DELETE FROM employees WHERE id = ?', (emp_id,))
    conn.commit()
    conn.close()
    return jsonify({"success": True, "message": "Staff record deleted successfully!"})

if __name__ == '__main__':
    init_db()
    print("🚀 Python Flask Backend Running on http://127.0.0.1:5000")
    app.run(debug=True, port=5000)