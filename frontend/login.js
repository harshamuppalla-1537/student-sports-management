
const loginForm = document.getElementById("loginForm");
const createAccountBtn = document.getElementById("createAccountBtn");
const message = document.getElementById("message");
const loginBtn = document.getElementById("loginBtn");

// LOGIN
loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    message.style.color = "red";
    message.textContent = "Logging in...";
    loginBtn.disabled = true;

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    loginBtn.disabled = false;

    if (error) {
        message.textContent = error.message;
        return;
    }

    message.style.color = "green";
    message.textContent = "Login successful!";

    window.location.href = "/index.html";
});

// CREATE ACCOUNT
createAccountBtn.addEventListener("click", async function () {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
        message.style.color = "red";
        message.textContent = "Please enter your email and password.";
        return;
    }

    if (password.length < 6) {
        message.style.color = "red";
        message.textContent = "Password must contain at least 6 characters.";
        return;
    }

    createAccountBtn.disabled = true;
    message.style.color = "blue";
    message.textContent = "Creating your account...";

    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password,
        options: {
            emailRedirectTo: window.location.origin + "/index.html"
        }
    });

    createAccountBtn.disabled = false;

    if (error) {
        message.style.color = "red";
        message.textContent = error.message;
        return;
    }

    if (data.session) {
        message.style.color = "green";
        message.textContent = "Account created successfully!";

        window.location.href = "/index.html";
    } else {
        message.style.color = "green";
        message.textContent =
            "Account created! Please check your email and confirm your account before logging in.";
    }
});
