import express, { Request, Response, NextFunction } from 'express';
import mysql from 'mysql2/promise';
import bodyParser from 'body-parser';
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const app = express();
const port = process.env.PORT || 5000;
app.use(bodyParser.json());
dotenv.config();
app.use(cors());

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Configure multer to store files in /uploads with their original name
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/'); // Ensure this folder exists
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + ext); // e.g., image-123456789.jpg
    }
});

const upload = multer({ storage });
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const dbConfig = {
    host: 'db',
    user: 'root',
    password: 'rootpassword', // יש להחליף עם הסיסמה שלך
    database: 'mydatabase',
};

let db: mysql.Connection;

console.log("Server is starting...");

const connectDB = async () => {
    try {
        db = await mysql.createConnection(dbConfig);

        // יצירת טבלאות אם לא קיימות
        await db.execute(`
            CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL,
            password TEXT,
            role ENUM('user' , 'admin') DEFAULT 'user'
            )
        `);

        await db.execute(`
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

        await db.execute(`
            CREATE TABLE IF NOT EXISTS folowing (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT,
            vacation_id INT 
            )
        `);

    } catch (error) {
        console.error('Error connecting to MySQL database:', error);
        process.exit(1)
    }
};

connectDB();

interface User {
    name: string;
    email: string;
    role: string;
    password: string;
}

//demo route
app.get('/demo', async (req: Request, res: Response) => {
    try {
        // Check if users table has data
        const [userCountRows] = await db.execute("SELECT COUNT(*) AS count FROM users");
        const userCount = (userCountRows as any)[0].count;

        // Check if vacations table has data
        const [vacationCountRows] = await db.execute("SELECT COUNT(*) AS count FROM vacations");
        const vacationCount = (vacationCountRows as any)[0].count;

        // Check if folowing table has data
        const [folowingCountRows] = await db.execute("SELECT COUNT(*) AS count FROM folowing");
        const folowingCount = (folowingCountRows as any)[0].count;

        if (userCount === 0) {
            const password = '1234'
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            await db.execute(`
                INSERT INTO users (name, email, password, role)
                VALUES 
                    ('ariel', 'ariel@gmail.com', ?, 'user'),
                    ('barouch', 'barouch@gmail.com', ?, 'admin')`,
                [hashedPassword, hashedPassword]
            );
        }

        if (vacationCount === 0) {
            await db.execute(`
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
            await db.execute(`
                INSERT INTO folowing (user_id, vacation_id)
                VALUES 
                    (1, 1), -- Ariel follows Paris
                    (1, 3), -- Ariel follows Hawaii
                    (2, 2)  -- barouch follows Tokyo
            `);
        }

        res.json({ message: 'Demo data seeded successfully (if tables were empty).' });
    } catch (error) {
        console.error('Error inserting demo data:', error);
        res.status(500).json({ error: 'Failed to insert demo data.' });
    }
});

const userAuthMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const token = req.header("x-auth-token");
    if (!token) return res.status(401).json({ msg: "No token for user, authorization denied" });
    try {
        const decoded = jwt.verify(token, process.env.SECRET as string) as any
        (req as any).user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ msg: "Invalid token" });
    }
};

const adminAuthMiddleware = (req: Request, res: Response, next: NextFunction) => {
    console.log('admin middleware activated')
    const token = req.header("x-auth-token");
    if (!token) return res.status(401).json({ msg: "No token for admin, authorization denied" });
    try {
        const decodedUser = jwt.verify(token, process.env.SECRET as string) as any
        (req as any).user = decodedUser;
        if (decodedUser.role !== 'admin') {
            return res.status(401).json({ msg: "unauthorized access go away!" });
        }
        next();
    } catch (err) {
        return res.status(401).json({ msg: "Invalid token" });
    }
};

app.post("/register", async (req: Request, res: Response): Promise<any>  => {
    try {
        const { name, email, password } = req.body;
        const [user] = await db.execute("SELECT * FROM users WHERE email = ?", [email]);

        if (Array.isArray(user) && user.length > 0) {
            return res.status(400).json({ msg: "User already exists" });  // Return here
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        await db.execute("INSERT INTO users (name, email, password) VALUES (?, ?, ?)", [name, email, hashedPassword]);
        res.json({ msg: "User registered successfully" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ msg: "Server error" });
    }
});

app.post("/login", async (req: Request, res: Response): Promise<any> => {
    try {
        const { email, password } = req.body;
        const [user]: any = await db.execute("SELECT * FROM users WHERE email = ?", [email]);
        if (!user) return res.status(400).json({ msg: "Email does not exist, create an account" });

        const isMatch = await bcrypt.compare(password, user[0].password);
        if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });

        jwt.sign({
            id: user[0].id,
            name: user[0].name,
            email: user[0].email,
            role: user[0].role,
        }, process.env.SECRET as string, { expiresIn: 3600 },
            (err, token) => {
                if (err) throw err;
                return res.json({ token });  // Add return here
            }
        );
    } catch (error) {
        res.status(500).json({ msg: "Server error" });
    }
});

app.use(userAuthMiddleware as any);

//user routes

app.get('/vacationsData', async (req: Request, res: Response) => {
    try {
        const [vacations] = await db.execute("SELECT * FROM vacations");
        const [folowing] = await db.execute("SELECT * FROM folowing");
        res.json({ vacations, folowing });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.post('/folowing/:userId/:vacationId', async (req: Request, res: Response) => {
    try {
        const userId = req.params.userId;
        const vacationId = req.params.vacationId;
        await db.execute('INSERT INTO folowing (user_id,vacation_id) VALUES (?, ?)', [userId, vacationId]);
        res.send('user data has been updated');
    } catch (error) {
        console.error('Error inserting into folowing:', error);
        res.status(500).send('An error occurred while updating user data');
    }
});

app.delete('/folowing/:userId/:vacationId', async (req: Request, res: Response) => {
    try {
        const userId = req.params.userId;
        const vacationId = req.params.vacationId;
        const [result]: any = await db.execute(
            'DELETE FROM folowing WHERE user_id = ? AND vacation_id = ?', [userId, vacationId]
        );

        if (result.affectedRows === 0) {
            res.status(404).send('No matching record found to delete');
        } else {
            res.send('User-vacation relationship deleted successfully');
        }
    } catch (error) {
        console.error('Error deleting from folowing:', error);
        res.status(500).send('An error occurred while deleting user data');
    }
});

app.use(adminAuthMiddleware as any);

//admin routes

app.post('/vacation', upload.single('image'), async (req: Request, res: Response) => {
    try {
        const { destination, description, price } = req.body;
        let { startDate, endDate } = req.body;
        const imageName = req.file?.filename;

        // Convert to date only format (YYYY-MM-DD)
        startDate = new Date(startDate).toISOString().slice(0, 10);
        endDate = new Date(endDate).toISOString().slice(0, 10);

        console.log({ destination, description, price, imageName, startDate, endDate });

        await db.execute(
            "INSERT INTO vacations (destination, description, price, imageName, startDate, endDate) VALUES (?, ?, ?, ?, ?, ?)",
            [destination, description, price, imageName, startDate, endDate]
        );

        res.status(200).json({ message: 'Vacation received', data: req.body });
    } catch (error) {
        console.error('Error while creating new data:', error);
        res.status(500).send('An error occurred while creating new vacation');
    }
});


app.delete('/vacation/:vacationId', async (req: Request, res: Response) => {
    try {
        const vacationId = Number(req.params.vacationId);
        const [result]: any = await db.execute(
            'DELETE FROM vacations WHERE id = ?', [vacationId]
        );

        if (result.affectedRows === 0) {
            res.status(404).send('No matching record found to delete');
        } else {
            res.send('vacation data has been deleted successfully');
        }
    } catch (error) {
        console.error('Error deleting from folowing:', error);
        res.status(500).send('An error occurred while deleting user data');
    }
})

app.patch('/vacation/:vacationId', upload.single('image'), async (req: Request, res: Response) => {
    try {
        const vacationId = Number(req.params.vacationId);
        const { destination, description, price, startDate, endDate } = req.body;


        // Build dynamic SQL query based on provided fields
        const updates: string[] = [];
        const values: any[] = [];
        const imageName = req.file?.filename;
        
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
        } else {

            values.push(vacationId); // Add vacationId to the values for the WHERE clause

            const query = `UPDATE vacations SET ${updates.join(', ')} WHERE id = ?`;

            const [result]: any = await db.execute(query, values);

            //If no rows are affected, return a 404 Not Found error.

            if (result.affectedRows === 0) {
                res.status(404).send('No matching record found to update');
            } else {
                res.json({ message: 'Vacation updated successfully' });
            }
        }
    } catch (error) {
        console.error('Error updating vacation:', error);
        res.status(500).send('An error occurred while updating vacation data');
    }
});

// הפעלת השרת
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});