
let loginEmail = document.getElementById('email');
let loginPassword = document.getElementById('password');
let signInBtn = document.getElementById('signInBtn');

signInBtn.addEventListener('click', function() {
    if(!loginEmail.value || !loginPassword.value) {
        return alert('Please enter both email and password.');
    }

    let allUsers = JSON.parse(localStorage.getItem('allUserData')) || [];

    let existingUser = allUsers.find(function(user) {
        return user.email.toLowerCase() == loginEmail.value.toLowerCase();
    });
    if(!existingUser) 
        return alert('No account found with this email.');
    
    if(existingUser.password == loginPassword.value) {
     alert('login successful');

     localStorage.setItem('loginUser', JSON.stringify(existingUser));

    window.location.href = 'index.html';
    }else{
        alert('Incorrect password. Please try again.');
    }


    
})