 let currentUser = { name: "Guest", photo: "https://i.pravatar.cc/150?img=1" };
  let posts = JSON.parse(localStorage.getItem('realbook_posts_v2')) || [];
  let postImageData = null;

  const fakeUsers = [
    { name: "Alex Rivera", photo: "https://i.pravatar.cc/150?img=5" },
    { name: "Emma Wilson", photo: "https://i.pravatar.cc/150?img=8" },
    { name: "Michael Chen", photo: "https://i.pravatar.cc/150?img=12" }
  ];

  function loadUser() {
    const saved = localStorage.getItem('realbook_user_v2');
    if (saved) {
      currentUser = JSON.parse(saved);
      updateUserUI();
      document.getElementById('profileModal').style.display = 'none';
    } else {
      document.getElementById('profileModal').style.display = 'flex';
    }
  }

  function updateUserUI() {
    document.querySelectorAll('#userPic, #currentUserPic, #sidebarUserPic, #panelUserPic').forEach(el => el.src = currentUser.photo);
    document.querySelectorAll('#sidebarUserName, #panelUserName').forEach(el => el.textContent = currentUser.name);
  }

  function saveProfile() {
    const name = document.getElementById('userNameInput').value.trim() || "User";
    const file = document.getElementById('userPhotoInput').files[0];
    const finalize = () => {
      currentUser.name = name;
      localStorage.setItem('realbook_user_v2', JSON.stringify(currentUser));
      updateUserUI();
      document.getElementById('profileModal').style.display = 'none';
      renderFeed();
      renderYourPosts();
    };
    if (file) {
      const reader = new FileReader();
      reader.onload = e => { currentUser.photo = e.target.result; finalize(); };
      reader.readAsDataURL(file);
    } else {
      finalize();
    }
  }

  function handleImageUpload(input) {
    if (input.files[0]) {
      const reader = new FileReader();
      reader.onload = e => postImageData = e.target.result;
      reader.readAsDataURL(input.files[0]);
    }
  }

  function createPost() {
    const text = document.getElementById('newPostText').value.trim();
    if (!text && !postImageData) return alert("Say something or add a photo!");
    posts.unshift({
      id: Date.now() + Math.random(),
      author: currentUser.name,
      authorPhoto: currentUser.photo,
      text: text || "Shared a photo",
      image: postImageData,
      timestamp: new Date().toLocaleString(),
      likes: [],
      comments: []
    });
    document.getElementById('newPostText').value = '';
    postImageData = null;
    document.getElementById('postImage').value = '';
    saveAndRender();
  }

  function toggleLike(postId) {
    const post = posts.find(p => p.id === postId);
    const i = post.likes.indexOf(currentUser.name);
    i === -1 ? post.likes.push(currentUser.name) : post.likes.splice(i, 1);
    saveAndRender();
  }

  function addComment(postId, input) {
    if (!input.value.trim()) return;
    const post = posts.find(p => p.id === postId);
    post.comments.push({
      author: currentUser.name,
      text: input.value.trim(),
      photo: currentUser.photo
    });
    input.value = '';
    saveAndRender();
  }

  function deletePost(postId) {
    if (confirm("Delete this post permanently?")) {
      posts = posts.filter(p => p.id !== postId);
      saveAndRender();
      renderYourPosts();
    }
  }

  function openProfilePanel() {
    document.getElementById('profilePanel').classList.add('show');
    renderYourPosts();
  }

  function closeProfilePanel() {
    document.getElementById('profilePanel').classList.remove('show');
  }

  function renderYourPosts() {
    const list = document.getElementById('yourPostsList');
    const yourPosts = posts.filter(p => p.author === currentUser.name);
    document.getElementById('postCount').textContent = yourPosts.length;

    if (yourPosts.length === 0) {
      list.innerHTML = "<p style='text-align:center; color:var(--gray);'>No posts yet</p>";
      return;
    }

    list.innerHTML = yourPosts.map(post => `
      <div class="your-post-item">
        <div class="delete-post-btn" onclick="deletePost(${post.id})"><i class="fas fa-trash"></i></div>
        <strong>${post.text.substring(0, 50)}${post.text.length > 50 ? '...' : ''}</strong>
        <br><small>${post.timestamp}</small>
      </div>
    `).join('');
  }

  function liveSearch() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const results = document.getElementById('searchResults');
    if (query.length < 2) { results.style.display = 'none'; results.innerHTML = ''; return; }

    const filtered = posts.filter(p => p.text.toLowerCase().includes(query) || p.author.toLowerCase().includes(query));
    results.style.display = 'block';
    results.innerHTML = filtered.length === 0
      ? "<p style='text-align:center; color:var(--gray);'>No posts found</p>"
      : "<h3>Search Results</h3>" + filtered.map(p => `
          <div class="card" style="padding:15px; margin-bottom:10px;">
            <strong>${p.author}</strong>: ${p.text.substring(0,100)}...
          </div>
        `).join('');
  }

  function renderFeed() {
    const feed = document.getElementById('feed');
    if (posts.length === 0) {
      fakeUsers.forEach(u => posts.push({
        id: Date.now() + Math.random(),
        author: u.name, authorPhoto: u.photo,
        text: "Hey! I'm using RealBook – the new social network!",
        image: null, timestamp: "Just now", likes: [], comments: []
      }));
    }

    feed.innerHTML = posts.map(post => {
      const isMine = post.author === currentUser.name;
      const isLiked = post.likes.includes(currentUser.name);
      return `
        <div class="post">
          <div class="post-header">
            <div class="post-user">
              <img src="${post.authorPhoto}">
              <div>
                <h4>${post.author}</h4>
                <span>${post.timestamp}</span>
              </div>
            </div>
            ${isMine ? `<i class="fas fa-ellipsis-h post-menu" onclick="deletePost(${post.id})"></i>` : ''}
          </div>
          <div class="post-content">
            <p>${post.text}</p>
            ${post.image ? `<img src="${post.image}">` : ''}
          </div>
          <div class="post-reactions">
            <div class="reaction-btn ${isLiked ? 'liked' : ''}" onclick="toggleLike(${post.id})">
              Like ${post.likes.length || ''}
            </div>
            <div class="reaction-btn">Comment ${post.comments.length}</div>
          </div>
          <div class="comments-section">
            ${post.comments.map(c => `
              <div class="comment">
                <img src="${c.photo}">
                <div class="comment-body">
                  <strong>${c.author}</strong>
                  <p>${c.text}</p>
                </div>
              </div>
            `).join('')}
            <div class="comment-input">
              <img src="${currentUser.photo}">
              <input type="text" placeholder="Write a comment..." onkeypress="if(event.key==='Enter') addComment(${post.id}, this)">
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function saveAndRender() {
    localStorage.setItem('realbook_posts_v2', JSON.stringify(posts));
    renderFeed();
  }

  function toggleTheme() {
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    document.body.setAttribute('data-theme', isDark ? 'light' : 'dark');
  }

  // Start
  loadUser();
  renderFeed();


  
console.log("running");
function reload(){

    const loginUser = JSON.parse(localStorage.getItem('loginUser'));

if(!loginUser) {
    window.location.href = 'login.html';
}

document.querySelector('#dashboardTitle').innerHTML = `Welcome ${loginUser.firstName} ${loginUser.lastName}!`;

document.querySelector('.card-title').innerHTML = `Hello, ${loginUser.firstName} ${loginUser.lastName}!`;

document.querySelector('.card-text').innerHTML = loginUser.description || "No description available.";
document.querySelector('#usertitle').innerHTML = loginUser.username;
document.querySelector('#useremail').innerHTML = loginUser.email;

document.querySelector('img').src = loginUser.profilePicture || 'image.png';

let editUsername = document.querySelector('#editUsername');
let editFirstName = document.querySelector('#editFirstName');
let editLastName = document.querySelector('#editLastName');
let editEmail = document.querySelector('#editEmail');
let editMessage = document.querySelector('#editMessage');
let editProfilePicture = document.querySelector('#editProfilePicture');


editUsername.value = loginUser.username || "";
editFirstName.value = loginUser.firstName || "";
editLastName.value = loginUser.lastName || "";
editEmail.value = loginUser.email || "";
editMessage.value = loginUser.description || "";
editProfilePicture.value = loginUser.profilePicture || "";
}

reload()

function logoutHandler(){
    localStorage.removeItem('loginUser');
    window.location.href = 'login.html';
}


function saveChanges(){
    
    const editDate = {
    username : editUsername.value,
    firstName : editFirstName.value,
    lastName : editLastName.value,
    email : editEmail.value,
    description : editMessage.value,
    profilePicture : editProfilePicture.value,

    }
    localStorage.setItem('loginUser', JSON.stringify(editDate));
    alert('Profile updated successfully!');
    

    let allUser = JSON.parse(localStorage.getItem('allUserData')) || [];

    let isExist = allUser.find(user => {
        return user.email.toLowerCase() == editEmail.value.toLowerCase();
    });

    isExist.username = editUsername.value;
    isExist.firstName = editFirstName.value;
    isExist.lastName = editLastName.value;
    isExist.email = editEmail.value;
    isExist.description = editMessage.value;
    isExist.profilePicture = editProfilePicture.value;

    localStorage.setItem('allUserData', JSON.stringify(allUser));
   reload()
}

