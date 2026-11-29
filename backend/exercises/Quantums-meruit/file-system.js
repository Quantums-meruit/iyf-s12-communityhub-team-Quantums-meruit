const fs = require("fs");
const path = require("path");

// Build a file path relative to this exercise
const filePath = path.join(__dirname, "message.txt");

// Create a file and write some content into it
fs.writeFileSync(filePath, "Welcome to the CommunityHub backend!");

// Read the file content
const content = fs.readFileSync(filePath, "utf8");

console.log("File location:", filePath);
console.log("File content:", content);