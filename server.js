const express = require('express');
const mongoose = require('mongoose');
const app = express();

// Middleware to parse JSON data
app.use(express.json());

// 1. Database Connection
// Replace 'your_mongodb_connection_string' with your actual MongoDB Compass or Atlas URL
const mongoURI = 'mongodb://127.0.0.1:27017/myInventoryDB'; 

mongoose.connect(mongoURI)
    .then(() => console.log("Connected to MongoDB successfully!"))
    .catch((err) => console.log("Database connection error: ", err));

// 2. Schema Definition
const postSchema = new mongoose.Schema({
    title: String,
    content: String
});

// 3. Creating the Model
const Post = mongoose.model('Post', postSchema);

// --- API ROUTES ---

// i) GET Route: To fetch all posts from MongoDB
app.get('/getPosts', async (req, res) => {
    try {
        const posts = await Post.find(); // find() command to get all data
        res.status(200).send(posts);
    } catch (error) {
        res.status(500).send({ message: "Error fetching posts" });
    }
});

// ii) POST Route: To add a new post into MongoDB
app.post('/addPosts', async (req, res) => {
    try {
        const newPost = new Post({
            title: req.body.title,
            content: req.body.content
        });
        
        await newPost.save(); // save() command to insert data
        res.status(201).send({ message: "Post added successfully", data: newPost });
    } catch (error) {
        res.status(500).send({ message: "Error adding post" });
    }
});

// iii) DELETE Route: To delete a post using its ID
app.delete('/delPosts', async (req, res) => {
    try {
        const { id } = req.body; // Getting ID from the request body
        const deletedPost = await Post.findByIdAndDelete(id); // findByIdAndDelete() command
        
        if (!deletedPost) {
            return res.status(404).send({ message: "Post not found" });
        }
        res.send({ message: "Post deleted successfully" });
    } catch (error) {
        res.status(500).send({ message: "Error deleting post" });
    }
});

// iv) PATCH Route: To update a specific post using ID in URL params
app.patch('/post/:id', async (req, res) => {
    try {
        const { id } = req.params; // Getting ID from the URL parameter
        const updates = req.body; // Getting update data from body

        const updatedPost = await Post.findByIdAndUpdate(id, updates, { new: true });
        
        if (!updatedPost) {
            return res.status(404).send({ message: "Post not found" });
        }
        res.send({ message: "Post updated successfully", updatedPost });
    } catch (error) {
        res.status(500).send({ message: "Error updating post" });
    }
});

// Server Setup
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});