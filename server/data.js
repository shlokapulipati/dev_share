
const snippets = [
  { 
    title: 'Node.js Hello World Server', 
    language: 'javascript', 
    code: "const http = require('http');\nconst server = http.createServer((req, res) => {\n  res.writeHead(200, {'Content-Type': 'text/plain'});\n  res.end('Hello World');\n});\nserver.listen(3000, () => console.log('Server running at http://localhost:3000'));", 
    tags: ['node', 'backend', 'basics'] 
  },
  { 
    title: 'Node.js Read File (fs)', 
    language: 'javascript', 
    code: "const fs = require('fs');\nfs.readFile('file.txt', 'utf8', (err, data) => {\n  if (err) throw err;\n  console.log(data);\n});", 
    tags: ['node', 'fs', 'files'] 
  },
  { 
    title: 'Node.js EventEmitter', 
    language: 'javascript', 
    code: "const EventEmitter = require('events');\nconst emitter = new EventEmitter();\nemitter.on('greet', name => console.log(`Hello ${name}`));\nemitter.emit('greet', 'Shloka');", 
    tags: ['node', 'events'] 
  },
  { 
    title: 'Express.js Basic Server', 
    language: 'javascript', 
    code: "const express = require('express');\nconst app = express();\nconst PORT = 3000;\n\napp.get('/', (req, res) => res.send('Hello Express'));\napp.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));", 
    tags: ['express', 'backend'] 
  },
  { 
    title: 'Express JSON Body Parser', 
    language: 'javascript', 
    code: "app.use(express.json());\napp.post('/data', (req, res) => {\n  console.log(req.body);\n  res.send('Received JSON');\n});", 
    tags: ['express', 'api', 'middleware'] 
  },
  { 
    title: 'Express Error Handling Middleware', 
    language: 'javascript', 
    code: "app.use((err, req, res, next) => {\n  console.error(err.stack);\n  res.status(500).send('Something broke!');\n});", 
    tags: ['express', 'error-handling'] 
  },
   {
    title: 'Mongoose Connection', 
    language: 'javascript', 
    code: "const mongoose = require('mongoose');\nmongoose.connect('mongodb://localhost:27017/mydb')\n  .then(() => console.log('MongoDB connected'))\n  .catch(err => console.error(err));", 
    tags: ['mongodb', 'mongoose', 'database'] 
  },
  { 
    title: 'Common Bash Navigation', 
    language: 'bash', 
    code: "cd /project/path\nls -la\npwd\ntouch file.txt\ncp file.txt file2.txt\nmv file2.txt folder/\nrm file.txt", 
    tags: ['bash', 'terminal', 'basics'] 
  },
  { 
    title: 'Kill Process on Port 3000', 
    language: 'bash', 
    code: "lsof -i :3000\nkill -9 <PID>", 
    tags: ['bash', 'devops', 'debugging'] 
  },
  { 
    title: 'Bcrypt Password Hashing', 
    language: 'javascript', 
    code: "const bcrypt = require('bcrypt');\nconst hashed = await bcrypt.hash('password123', 10);\nawait bcrypt.compare('password123', hashed);", 
    tags: ['security', 'auth', 'node'] 
  },
  { 
    title: 'JWT Sign and Verify', 
    language: 'javascript', 
    code: "const jwt = require('jsonwebtoken');\nconst token = jwt.sign({ id: user._id }, 'secret', { expiresIn: '1h' });\njwt.verify(token, 'secret');", 
    tags: ['jwt', 'auth', 'security'] 
  },
    { title: 'useWindowSize Hook', language: 'javascript', code: 'function useWindowSize() {\n  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });\n  useEffect(() => {\n    const handleResize = () => setSize({ width: window.innerWidth, height: window.innerHeight });\n    window.addEventListener("resize", handleResize);\n    return () => window.removeEventListener("resize", handleResize);\n  }, []);\n  return size;\n}', tags: ['react', 'hooks', 'ui'] },
    { title: 'Tailwind Glassmorphism Card', language: 'html', code: '<div class="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 shadow-xl">\n  <h2 class="text-white">Glass Card</h2>\n</div>', tags: ['tailwind', 'css', 'ui'] },
    { title: 'Framer Motion Fade In', language: 'javascript', code: '<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>\n  Content\n</motion.div>', tags: ['react', 'animation'] },
    { title: 'Express Request Logger', language: 'javascript', code: 'app.use((req, res, next) => {\n  console.log(`${req.method} ${req.url} - ${new Date().toISOString()}`);\n  next();\n});', tags: ['node', 'middleware'] },
    { title: 'Mongoose Connection Boilerplate', language: 'javascript', code: 'mongoose.connect(process.env.MONGO_URI)\n  .then(() => console.log("DB Connected"))\n  .catch(err => console.error(err));', tags: ['node', 'mongodb'] },
    { title: 'Bcrypt Password Hashing', language: 'javascript', code: 'const salt = await bcrypt.genSalt(10);\nconst hashed = await bcrypt.hash(password, salt);', tags: ['security', 'node'] },
    { title: 'Pandas Read CSV and Filter', language: 'python', code: 'import pandas as pd\ndf = pd.read_csv("data.csv")\nfiltered = df[df["score"] > 80].sort_values("date")', tags: ['python', 'data'] },
    { title: 'Python Simple HTTP Server', language: 'python', code: 'import http.server\nimport socketserver\nPORT = 8000\nwith socketserver.TCPServer(("", PORT), http.server.SimpleHTTPRequestHandler) as httpd:\n    httpd.serve_forever()', tags: ['python', 'network'] },
    { title: 'Auto-Update & Cleanup Bash', language: 'bash', code: 'sudo apt update && sudo apt upgrade -y && sudo apt autoremove -y', tags: ['bash', 'linux'] },
    { title: 'Docker Compose Postgre Service', language: 'yaml', code: 'services:\n  db:\n    image: postgres\n    environment:\n      POSTGRES_PASSWORD: example', tags: ['docker', 'devops'] },
    { title: 'Rust Thread Spawn', language: 'rust', code: 'use std::thread;\nthread::spawn(|| {\n    for i in 1..10 { println!("hi from thread {}", i); }\n}).join().unwrap();', tags: ['rust', 'concurrency'] },
    { title: 'C++ Vector Sorting', language: 'cpp', code: '#include <algorithm>\n#include <vector>\nsort(vec.begin(), vec.end());', tags: ['cpp', 'stl'] },
    { 
    title: 'Mongoose Connection (127.0.0.1)', 
    language: 'javascript', 
    code: "const mongoose = require('mongoose');\n\nmongoose.connect('mongodb://127.0.0.1:27017/mydatabase', {\n    useNewUrlParser: true,\n    useUnifiedTopology: true\n})\n.then(() => console.log('MongoDB connected'))\n.catch(err => console.error('MongoDB connection error:', err));", 
    tags: ['mongodb', 'mongoose', 'backend'] 
  },
  { 
    title: 'MongoDB Native Driver Connection', 
    language: 'javascript', 
    code: "const { MongoClient } = require('mongodb');\nconst uri = 'mongodb://127.0.0.1:27017';\nconst client = new MongoClient(uri);\n\nasync function run() {\n    try {\n        await client.connect();\n        console.log('MongoDB connected');\n        const db = client.db('mydatabase');\n    } catch (err) {\n        console.error(err);\n    } finally {\n        await client.close();\n    }\n}\nrun();", 
    tags: ['mongodb', 'driver', 'async'] 
  },
  { 
    title: 'Mongoose Schema & Model Definition', 
    language: 'javascript', 
    code: "const { Schema, model } = require('mongoose');\n\nconst userSchema = new Schema({\n    name: { type: String, required: true },\n    email: { type: String, required: true, unique: true },\n    age: Number,\n    createdAt: { type: Date, default: Date.now }\n});\n\nconst User = model('User', userSchema);", 
    tags: ['mongoose', 'schema', 'models'] 
  },
  { 
    title: 'Mongoose Create & Save Document', 
    language: 'javascript', 
    code: "async function createUser() {\n    const user = new User({ name: 'Shloka', email: 'shloka@example.com', age: 22 });\n    await user.save();\n    console.log('User created:', user);\n}\ncreateUser();", 
    tags: ['mongoose', 'crud', 'create'] 
  },
  { 
    title: 'Mongoose Find (FindAll vs FindOne)', 
    language: 'javascript', 
    code: "async function getUsers() {\n    const users = await User.find(); // all users\n    const singleUser = await User.findOne({ name: 'Shloka' });\n    console.log(users, singleUser);\n}\ngetUsers();", 
    tags: ['mongoose', 'query', 'read'] 
  },
  { 
    title: 'Mongoose FindOneAndUpdate', 
    language: 'javascript', 
    code: "async function updateUser() {\n    const user = await User.findOneAndUpdate(\n        { name: 'Shloka' },\n        { age: 23 },\n        { new: true } // returns updated document\n    );\n    console.log('Updated User:', user);\n}\nupdateUser();", 
    tags: ['mongoose', 'update', 'crud'] 
  },
  { 
    title: 'Mongoose Delete One User', 
    language: 'javascript', 
    code: "async function deleteUser() {\n    await User.deleteOne({ name: 'Shloka' });\n    console.log('User deleted');\n}\ndeleteUser();", 
    tags: ['mongoose', 'crud', 'delete'] 
  },
  { 
    title: 'Mongoose Aggregation Pipeline (Match & Group)', 
    language: 'javascript', 
    code: "async function userStats() {\n    const stats = await User.aggregate([\n        { $match: { age: { $gte: 18 } } },\n        { $group: { _id: null, avgAge: { $avg: '$age' }, total: { $sum: 1 } } }\n    ]);\n    console.log('User Stats:', stats);\n}\nuserStats();", 
    tags: ['mongodb', 'aggregation', 'analytics'] 
  },
  { 
    title: 'MongoDB Native: Insert Document', 
    language: 'javascript', 
    code: "async function insertDocument() {\n    const db = client.db('mydatabase');\n    const users = db.collection('users');\n    const result = await users.insertOne({ name: 'Shloka', age: 22 });\n    console.log('Inserted:', result.insertedId);\n}", 
    tags: ['mongodb', 'native-driver', 'write'] 
  },
  { 
    title: 'MongoDB Native: Update One Document', 
    language: 'javascript', 
    code: "async function updateDocument() {\n    const db = client.db('mydatabase');\n    const users = db.collection('users');\n    await users.updateOne({ name: 'Shloka' }, { $set: { age: 23 } });\n    console.log('User updated');\n}", 
    tags: ['mongodb', 'native-driver', 'update'] 
  },
  { 
    title: 'MongoDB Native: Delete One Document', 
    language: 'javascript', 
    code: "async function deleteDocument() {\n    const db = client.db('mydatabase');\n    const users = db.collection('users');\n    await users.deleteOne({ name: 'Shloka' });\n    console.log('User deleted');\n}", 
    tags: ['mongodb', 'native-driver', 'delete'] 
  }
];
module.exports = snippets;