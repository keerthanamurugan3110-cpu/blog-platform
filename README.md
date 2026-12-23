
# Blog Platform with Comments

## Project Overview
A full-stack Blog Platform where users can register, log in, create blog posts, edit and delete their own posts, and add comments to blog posts.

## Technologies Used

### Frontend
- HTML
- CSS
- JavaScript

### Backend
- Node.js
- Express.js
- REST API
- JWT Authentication
- bcryptjs

### Database
- TiDB Cloud
- MySQL
- mysql2

### Tools
- Visual Studio Code
- Postman
- Git
- GitHub

## Main Features
1. User registration
2. Secure login and password hashing
3. JWT-based authentication
4. Create blog posts
5. View all blog posts
6. Edit blog posts
7. Delete blog posts
8. Add comments
9. View comments with author names
10. Store application data in TiDB Cloud

## Project Structure

blog-platform/
- backend/
  - config/
  - middleware/
  - routers/
  - server.js
- frontend/
  - index.html
  - style.css
  - script.js
- .gitignore
- README.md

## How to Run the Project

1. Clone the repository.
2. Open the backend folder.
3. Install dependencies using npm install.
4. Configure database credentials in backend/.env.
5. Start the backend using npm run dev.
6. Open frontend/index.html in a browser.

## Database Tables
- users
- posts
- comments

## Applications
This project demonstrates how a blogging website can manage users, blog posts, authentication, and comments using a full-stack web application.
