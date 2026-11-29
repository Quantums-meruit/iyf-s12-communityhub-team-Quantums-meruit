const fs = require("fs");
const path = require("path");

// Build a file path relative to this exercise.
const filePath = path.join(__dirname, "message.txt");

// Create a file and write some content into it.
fs.writeFileSync(filePath, "Welcome to the CommunityHub backend!");

// Read the file content synchronously.
const content = fs.readFileSync(filePath, "utf8");

console.log("File location:", filePath);
console.log("File content:", content);

// Read the file asynchronously and handle errors.
fs.readFile(filePath, "utf8", (error, data) => {
  if (error) {
    console.error(error);
    return;
  }

  console.log("Asynchronous file content:", data);
});

console.log("Joined path:", path.join(__dirname, "files", "data.json"));
console.log("File extension:", path.extname("photo.jpg"));