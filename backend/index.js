"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const promise_1 = __importDefault(require("mysql2/promise"));
const body_parser_1 = __importDefault(require("body-parser"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const dotenv_1 = __importDefault(require("dotenv"));
const cors_1 = __importDefault(require("cors"));
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const app = (0, express_1.default)();
const port = process.env.PORT || 5000;
app.use(body_parser_1.default.json());
dotenv_1.default.config();
app.use((0, cors_1.default)());
const uploadDir = path_1.default.join(__dirname, 'uploads');
if (!fs_1.default.existsSync(uploadDir)) {
    fs_1.default.mkdirSync(uploadDir);
}
// Configure multer to store files in /uploads with their original name
const storage = multer_1.default.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/'); // Ensure this folder exists
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path_1.default.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + ext); // e.g., image-123456789.jpg
    }
});
const upload = (0, multer_1.default)({ storage });
app.use('/uploads', express_1.default.static(path_1.default.join(__dirname, 'uploads')));
const dbConfig = {
    host: 'db',
    user: 'root',
    password: 'rootpassword', // יש להחליף עם הסיסמה שלך
    database: 'mydatabase',
};
let db;
console.log("Server is starting...");
const connectDB = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        db = yield promise_1.default.createConnection(dbConfig);
        // יצירת טבלאות אם לא קיימות
        yield db.execute(`
            CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL,
            password TEXT,
            role ENUM('user' , 'admin') DEFAULT 'user'
            )
        `);
        yield db.execute(`
            CREATE TABLE IF NOT EXISTS vacations (
            id INT AUTO_INCREMENT PRIMARY KEY,
            destination VARCHAR(255),
            description TEXT NOT NULL,
            price INT,
            imageName VARCHAR(255),
            startDate DATETIME NOT NULL,
            endDate DATETIME NOT NULL
            )
        `);
        yield db.execute(`
            CREATE TABLE IF NOT EXISTS folowing (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT,
            vacation_id INT 
            )
        `);
    }
    catch (error) {
        console.error('Error connecting to MySQL database:', error);
        process.exit(1);
    }
});
connectDB();
//demo route
app.get('/demo', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Check if users table has data
        const [userCountRows] = yield db.execute("SELECT COUNT(*) AS count FROM users");
        const userCount = userCountRows[0].count;
        // Check if vacations table has data
        const [vacationCountRows] = yield db.execute("SELECT COUNT(*) AS count FROM vacations");
        const vacationCount = vacationCountRows[0].count;
        // Check if folowing table has data
        const [folowingCountRows] = yield db.execute("SELECT COUNT(*) AS count FROM folowing");
        const folowingCount = folowingCountRows[0].count;
        if (userCount === 0) {
            const password = '1234';
            const salt = yield bcryptjs_1.default.genSalt(10);
            const hashedPassword = yield bcryptjs_1.default.hash(password, salt);
            yield db.execute(`
                INSERT INTO users (name, email, password, role)
                VALUES 
                    ('ariel', 'ariel@gmail.com', ?, 'user'),
                    ('barouch', 'barouch@gmail.com', ?, 'admin')`, [hashedPassword, hashedPassword]);
        }
        if (vacationCount === 0) {
            yield db.execute(`
                INSERT INTO vacations (destination, description, price, imageName, startDate, endDate)
                VALUES 
                    ('Paris', 'Romantic getaway in Paris', 1200, 'paris.jpg', '2025-06-01 00:00:00', '2025-06-10 00:00:00'),
                    ('Tokyo', 'Explore vibrant city life', 1500, 'tokyo.jpg', '2025-07-15 00:00:00', '2025-07-25 00:00:00'),
                    ('Hawaii', 'Relax on the beaches of Hawaii', 1800, 'hawaii.jpg', '2025-08-01 00:00:00', '2025-08-10 00:00:00'),
                    ('Rome', 'Historical tour of Rome', 1100, 'rome.jpg', '2025-09-05 00:00:00', '2025-09-15 00:00:00'),
                    ('New York', 'Discover the Big Apple', 1300, 'newyork.jpg', '2025-10-01 00:00:00', '2025-10-10 00:00:00'),
                    ('Barcelona', 'Culture and beaches in Barcelona', 1250, 'barcelona.jpg', '2025-06-20 00:00:00', '2025-06-30 00:00:00'),
                    ('Bangkok', 'Exotic adventure in Thailand', 1000, 'bangkok.jpg', '2025-11-10 00:00:00', '2025-11-20 00:00:00'),
                    ('Sydney', 'Visit the land Down Under', 1600, 'sydney.jpg', '2025-12-01 00:00:00', '2025-12-10 00:00:00'),
                    ('Cape Town', 'Experience South African beauty', 1400, 'capetown.jpg', '2025-07-05 00:00:00', '2025-07-15 00:00:00'),
                    ('Dubai', 'Luxury and modern marvels', 1700, 'dubai.jpg', '2025-08-15 00:00:00', '2025-08-25 00:00:00'),
                    ('Amsterdam', 'Canals and culture in Amsterdam', 1150, 'amsterdam.jpg', '2025-09-20 00:00:00', '2025-09-30 00:00:00'),
                    ('Iceland', 'Chase the Northern Lights', 1900, 'iceland.jpg', '2025-10-15 00:00:00', '2025-10-25 00:00:00')
            `);
        }
        if (folowingCount === 0) {
            yield db.execute(`
                INSERT INTO folowing (user_id, vacation_id)
                VALUES 
                    (1, 1), -- Ariel follows Paris
                    (1, 3), -- Ariel follows Hawaii
                    (2, 2)  -- barouch follows Tokyo
            `);
        }
        res.json({ message: 'Demo data seeded successfully (if tables were empty).' });
    }
    catch (error) {
        console.error('Error inserting demo data:', error);
        res.status(500).json({ error: 'Failed to insert demo data.' });
    }
}));
const userAuthMiddleware = (req, res, next) => {
    const token = req.header("x-auth-token");
    if (!token)
        return res.status(401).json({ msg: "No token for user, authorization denied" });
    try {
        const decoded = jsonwebtoken_1.default.verify(token, process.env.SECRET);
        req.user = decoded;
        next();
    }
    catch (err) {
        return res.status(401).json({ msg: "Invalid token" });
    }
};
const adminAuthMiddleware = (req, res, next) => {
    console.log('admin middleware activated');
    const token = req.header("x-auth-token");
    if (!token)
        return res.status(401).json({ msg: "No token for admin, authorization denied" });
    try {
        const decodedUser = jsonwebtoken_1.default.verify(token, process.env.SECRET);
        req.user = decodedUser;
        if (decodedUser.role !== 'admin') {
            return res.status(401).json({ msg: "unauthorized access go away!" });
        }
        next();
    }
    catch (err) {
        return res.status(401).json({ msg: "Invalid token" });
    }
};
app.post("/register", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, email, password } = req.body;
        const [user] = yield db.execute("SELECT * FROM users WHERE email = ?", [email]);
        if (Array.isArray(user) && user.length > 0) {
            return res.status(400).json({ msg: "User already exists" }); // Return here
        }
        const salt = yield bcryptjs_1.default.genSalt(10);
        const hashedPassword = yield bcryptjs_1.default.hash(password, salt);
        yield db.execute("INSERT INTO users (name, email, password) VALUES (?, ?, ?)", [name, email, hashedPassword]);
        res.json({ msg: "User registered successfully" });
    }
    catch (error) {
        console.log(error);
        res.status(500).json({ msg: "Server error" });
    }
}));
app.post("/login", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, password } = req.body;
        const [user] = yield db.execute("SELECT * FROM users WHERE email = ?", [email]);
        if (!user)
            return res.status(400).json({ msg: "Email does not exist, create an account" });
        const isMatch = yield bcryptjs_1.default.compare(password, user[0].password);
        if (!isMatch)
            return res.status(400).json({ msg: "Invalid credentials" });
        jsonwebtoken_1.default.sign({
            id: user[0].id,
            name: user[0].name,
            email: user[0].email,
            role: user[0].role,
        }, process.env.SECRET, { expiresIn: 3600 }, (err, token) => {
            if (err)
                throw err;
            return res.json({ token }); // Add return here
        });
    }
    catch (error) {
        res.status(500).json({ msg: "Server error" });
    }
}));
app.use(userAuthMiddleware);
//user routes
app.get('/vacationsData', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [vacations] = yield db.execute("SELECT * FROM vacations");
        const [folowing] = yield db.execute("SELECT * FROM folowing");
        res.json({ vacations, folowing });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}));
app.post('/folowing/:userId/:vacationId', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.params.userId;
        const vacationId = req.params.vacationId;
        yield db.execute('INSERT INTO folowing (user_id,vacation_id) VALUES (?, ?)', [userId, vacationId]);
        res.send('user data has been updated');
    }
    catch (error) {
        console.error('Error inserting into folowing:', error);
        res.status(500).send('An error occurred while updating user data');
    }
}));
app.delete('/folowing/:userId/:vacationId', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.params.userId;
        const vacationId = req.params.vacationId;
        const [result] = yield db.execute('DELETE FROM folowing WHERE user_id = ? AND vacation_id = ?', [userId, vacationId]);
        if (result.affectedRows === 0) {
            res.status(404).send('No matching record found to delete');
        }
        else {
            res.send('User-vacation relationship deleted successfully');
        }
    }
    catch (error) {
        console.error('Error deleting from folowing:', error);
        res.status(500).send('An error occurred while deleting user data');
    }
}));
app.use(adminAuthMiddleware);
//admin routes
app.post('/vacation', upload.single('image'), (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { destination, description, price } = req.body;
        let { startDate, endDate } = req.body;
        const imageName = (_a = req.file) === null || _a === void 0 ? void 0 : _a.filename;
        // Convert to date only format (YYYY-MM-DD)
        startDate = new Date(startDate).toISOString().slice(0, 10);
        endDate = new Date(endDate).toISOString().slice(0, 10);
        console.log({ destination, description, price, imageName, startDate, endDate });
        yield db.execute("INSERT INTO vacations (destination, description, price, imageName, startDate, endDate) VALUES (?, ?, ?, ?, ?, ?)", [destination, description, price, imageName, startDate, endDate]);
        res.status(200).json({ message: 'Vacation received', data: req.body });
    }
    catch (error) {
        console.error('Error while creating new data:', error);
        res.status(500).send('An error occurred while creating new vacation');
    }
}));
app.delete('/vacation/:vacationId', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const vacationId = Number(req.params.vacationId);
        const [result] = yield db.execute('DELETE FROM vacations WHERE id = ?', [vacationId]);
        if (result.affectedRows === 0) {
            res.status(404).send('No matching record found to delete');
        }
        else {
            res.send('vacation data has been deleted successfully');
        }
    }
    catch (error) {
        console.error('Error deleting from folowing:', error);
        res.status(500).send('An error occurred while deleting user data');
    }
}));
app.patch('/vacation/:vacationId', upload.single('image'), (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const vacationId = Number(req.params.vacationId);
        const { destination, description, price, startDate, endDate } = req.body;
        // Build dynamic SQL query based on provided fields
        const updates = [];
        const values = [];
        const imageName = (_a = req.file) === null || _a === void 0 ? void 0 : _a.filename;
        if (destination) {
            updates.push('destination = ?');
            values.push(destination);
        }
        if (description) {
            updates.push('description = ?');
            values.push(description);
        }
        if (price) {
            updates.push('price = ?');
            values.push(price);
        }
        if (imageName) {
            updates.push('imageName = ?');
            values.push(imageName);
        }
        if (startDate) {
            updates.push('startDate = ?');
            values.push(startDate);
        }
        if (endDate) {
            updates.push('endDate = ?');
            values.push(endDate);
        }
        if (updates.length === 0) {
            res.status(400).json({ message: 'No fields provided for update' });
        }
        else {
            values.push(vacationId); // Add vacationId to the values for the WHERE clause
            const query = `UPDATE vacations SET ${updates.join(', ')} WHERE id = ?`;
            const [result] = yield db.execute(query, values);
            //If no rows are affected, return a 404 Not Found error.
            if (result.affectedRows === 0) {
                res.status(404).send('No matching record found to update');
            }
            else {
                res.json({ message: 'Vacation updated successfully' });
            }
        }
    }
    catch (error) {
        console.error('Error updating vacation:', error);
        res.status(500).send('An error occurred while updating vacation data');
    }
}));
// הפעלת השרת
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
