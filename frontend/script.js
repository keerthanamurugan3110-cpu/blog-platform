
const API_URL = "https://blog-platform-backend-iy4i.onrender.com/api";
let token = localStorage.getItem("blogToken");

function showMessage(elementId, message, success = true) {
    const element = document.getElementById(elementId);
    element.textContent = message;
    element.style.color = success ? "green" : "red";
}

// GET LOGGED-IN USER ID FROM JWT
function getUserId() {
    try {
        if (!token) return null;

        const payload = token.split(".")[1];
        const decoded = JSON.parse(
            atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
        );

        return decoded.id;
    } catch (error) {
        return null;
    }
}

// REGISTER
document.getElementById("registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();
        showMessage("authMessage", data.message, response.ok);

        if (response.ok) {
            document.getElementById("registerForm").reset();
        }
    } catch (error) {
        showMessage("authMessage", "Unable to connect to server.", false);
    }
});

// LOGIN
document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok && data.token) {
            token = data.token;
            localStorage.setItem("blogToken", token);

            showMessage("authMessage", "Login successful!");
            document.getElementById("loginForm").reset();
            document.getElementById("postForm").style.display = "block";

            loadPosts();
        } else {
            showMessage("authMessage", data.message || "Login failed.", false);
        }
    } catch (error) {
        showMessage("authMessage", "Unable to connect to server.", false);
    }
});

// LOGOUT
document.getElementById("logoutButton").addEventListener("click", () => {
    token = null;
    localStorage.removeItem("blogToken");

    document.getElementById("postForm").style.display = "none";
    showMessage("authMessage", "Logged out successfully!");
    loadPosts();
});

// CREATE POST
document.getElementById("postForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!token) {
        showMessage("postMessage", "Please login first.", false);
        return;
    }

    const title = document.getElementById("postTitle").value.trim();
    const content = document.getElementById("postContent").value.trim();

    try {
        const response = await fetch(`${API_URL}/posts`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ title, content })
        });

        const data = await response.json();

        if (response.ok) {
            showMessage("postMessage", "Blog post published successfully!");
            document.getElementById("postForm").reset();
            loadPosts();
        } else {
            showMessage("postMessage", data.message || "Unable to publish post.", false);
        }
    } catch (error) {
        showMessage("postMessage", "Unable to connect to server.", false);
    }
});

// EDIT POST
async function editPost(post) {
    const newTitle = prompt("Enter new blog title:", post.title);

    if (newTitle === null) return;

    const newContent = prompt("Enter new blog content:", post.content);

    if (newContent === null) return;

    if (!newTitle.trim() || !newContent.trim()) {
        alert("Title and content cannot be empty.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/posts/${post.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                title: newTitle.trim(),
                content: newContent.trim()
            })
        });

        const data = await response.json();

        if (response.ok) {
            alert("Blog post updated successfully!");
            loadPosts();
        } else {
            alert(data.message || "Unable to update post.");
        }
    } catch (error) {
        alert("Unable to connect to server.");
    }
}

// DELETE POST
async function deletePost(postId) {
    if (!confirm("Are you sure you want to delete this blog post?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/posts/${postId}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok) {
            alert("Blog post deleted successfully!");
            loadPosts();
        } else {
            alert(data.message || "Unable to delete post.");
        }
    } catch (error) {
        alert("Unable to connect to server.");
    }
}

// LOAD ALL POSTS
async function loadPosts() {
    const container = document.getElementById("postsContainer");

    try {
        const response = await fetch(`${API_URL}/posts`);
        const data = await response.json();

        container.innerHTML = "";

        if (!response.ok || !data.success) {
            container.textContent = "Unable to load blog posts.";
            return;
        }

        if (data.posts.length === 0) {
            container.textContent = "No blog posts yet.";
            return;
        }

        const currentUserId = getUserId();

        data.posts.forEach(post => {
            const card = document.createElement("div");
            card.className = "blog-card";

            const title = document.createElement("h3");
            title.textContent = post.title;

            const author = document.createElement("p");
            author.className = "author";
            author.textContent = `Written by: ${post.author}`;

            const content = document.createElement("p");
            content.className = "blog-content";
            content.textContent = post.content;

            card.append(title, author, content);

            // Show edit and delete only to the post owner
            if (currentUserId !== null &&
                Number(post.user_id) === Number(currentUserId)) {

                const editButton = document.createElement("button");
                editButton.textContent = "Edit Post";
                editButton.addEventListener("click", () => editPost(post));

                const deleteButton = document.createElement("button");
                deleteButton.textContent = "Delete Post";
                deleteButton.className = "delete-button";
                deleteButton.addEventListener("click", () => deletePost(post.id));

                card.append(editButton, deleteButton);
            }

            const commentsHeading = document.createElement("h4");
            commentsHeading.textContent = "Comments";

            const commentList = document.createElement("ul");
            commentList.className = "comment-list";
            commentList.id = `comments-${post.id}`;

            const commentForm = document.createElement("form");
            commentForm.className = "comment-form";

            const commentInput = document.createElement("textarea");
            commentInput.placeholder = "Write your comment...";
            commentInput.required = true;

            const commentButton = document.createElement("button");
            commentButton.type = "submit";
            commentButton.textContent = "Add Comment";

            commentForm.append(commentInput, commentButton);

            commentForm.addEventListener("submit", async (e) => {
                e.preventDefault();
                await addComment(post.id, commentInput);
            });

            card.append(commentsHeading, commentList, commentForm);
            container.appendChild(card);

            loadComments(post.id);
        });

    } catch (error) {
        console.error("LOAD POSTS ERROR:", error);
        container.textContent = "Unable to connect to backend.";
    }
}

// LOAD COMMENTS
async function loadComments(postId) {
    try {
        const response = await fetch(`${API_URL}/comments/${postId}`);
        const data = await response.json();

        const list = document.getElementById(`comments-${postId}`);

        if (!list || !response.ok) return;

        list.innerHTML = "";

        if (data.comments.length === 0) {
            const item = document.createElement("li");
            item.textContent = "No comments yet.";
            list.appendChild(item);
            return;
        }

        data.comments.forEach(comment => {
            const item = document.createElement("li");
            item.textContent = `${comment.author}: ${comment.content}`;
            list.appendChild(item);
        });

    } catch (error) {
        console.error("LOAD COMMENTS ERROR:", error);
    }
}

// ADD COMMENT
async function addComment(postId, commentInput) {
    if (!token) {
        alert("Please login to add a comment.");
        return;
    }

    const content = commentInput.value.trim();

    if (!content) {
        alert("Please enter a comment.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/comments/${postId}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ content })
        });

        const data = await response.json();

        if (response.ok) {
            commentInput.value = "";
            await loadComments(postId);
            alert("Comment added successfully!");
        } else {
            alert(data.message || "Unable to add comment.");
        }
    } catch (error) {
        alert("Unable to connect to server.");
    }
}

// INITIALIZE WEBSITE
if (!token) {
    document.getElementById("postForm").style.display = "none";
}

loadPosts();
