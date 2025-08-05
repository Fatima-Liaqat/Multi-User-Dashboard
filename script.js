
    // Global state variables for managing users and pagination
    let allUsers = [];
    let filteredUsers = [];
    let currentPage = 1;
    const usersPerPage = 6;
    let editUserId = null;
    let deleteUserId = null;
    
    // Initialize the application when the window loads
    window.onload = initializeApp;
    // Fetches initial user data from cache and API
    async function initializeApp() 
    {
        showSpinner();
        try 
        {
            const cachedUsers = localStorage.getItem('allUsersData');
            if (cachedUsers) 
            {
                allUsers = JSON.parse(cachedUsers);
                filteredUsers = [...allUsers];
                renderPage(1); 
            }

            const apiHeaders = 
            { 
                headers: 
                { 
                    'x-api-key': 'reqres-free-v1' 
                } 
            };

        const [page1Res, page2Res] = await Promise.all
        ([
            fetch('https://reqres.in/api/users?page=1', apiHeaders), 
            fetch('https://reqres.in/api/users?page=2', apiHeaders)  
        ]);
            const page1Data = await page1Res.json();
            const page2Data = await page2Res.json();
        
            allUsers = [...page1Data.data, ...page2Data.data];
            localStorage.setItem('allUsersData', JSON.stringify(allUsers));
        
            handleSearch(); 
        } 
        catch (error) 
        {
            console.error("Initialization failed:", error);
            showAlert("Error: Could not connect to the API. Please check your network connection.");
        }
        finally 
        {
        hideSpinner();
        }
    }

    // Renders the user cards for the current page and updates pagination 
    function renderPage(page) 
    {
        currentPage = page;
        const container = document.getElementById("user-container");
        container.innerHTML = "";

        const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
    
        const startIndex = (page - 1) * usersPerPage;
        const endIndex = startIndex + usersPerPage;
        const usersForPage = filteredUsers.slice(startIndex, endIndex);

        if (usersForPage.length === 0) 
        {
            container.innerHTML = `<p>No users found.</p>`;
            document.getElementById('pagination-controls').style.display = 'none';
            return;
        }
    
        document.getElementById('pagination-controls').style.display = 'block';

        usersForPage.forEach(user => 
        {
            const div = document.createElement("div");
            div.className = "user-card";
            div.id = `user-${user.id}`;
            div.innerHTML = String.raw`
            <img src="${user.avatar || 'https://via.placeholder.com/120'}" alt="${user.first_name}" onerror="this.onerror=null;this.src='https://via.placeholder.com/120';"/>
            <div class="user-card-details">
                <p class="user-name">${user.first_name} ${user.last_name}</p>
                <p class="user-email">${user.email}</p>
            </div>
            <div class="user-card-actions">
                <button onclick='openEditModal(${user.id}, "${user.first_name}", "${user.last_name}", "${user.email}", "${user.avatar}")'>Edit</button>
                <button onclick="openDeleteConfirmModal(${user.id})" class="delete-btn">Delete</button>
            </div>`;
            container.appendChild(div);
        });

        document.getElementById("page-info").innerText = `Page ${currentPage} of ${totalPages || 1}`;
        document.getElementById("prev-btn").disabled = currentPage === 1;
        document.getElementById("next-btn").disabled = currentPage === totalPages || totalPages === 0;
    }

    // Filters the displayed users based on text in the search input
    function handleSearch() 
    {
        const searchTerm = document.getElementById('search-input').value.toLowerCase();
        filteredUsers = allUsers.filter(user => 
        {
            const fullName = `${user.first_name} ${user.last_name}`.toLowerCase();
            const email = user.email.toLowerCase();
            return fullName.includes(searchTerm) || email.includes(searchTerm);
        });
        renderPage(1);
    }

    // Submits form data to either create a new user or update an existing one
    async function submitUser() 
    {
        const firstName = document.getElementById("first-name").value;
        const lastName = document.getElementById("last-name").value;
        const email = document.getElementById("email").value;
        const avatar = document.getElementById("avatar").value;
    
        const isEditing = !!editUserId;
        const method = isEditing ? "PUT" : "POST";
        const url = isEditing ? `https://reqres.in/api/users/${editUserId}` : 'https://reqres.in/api/users';

        showSpinner();
        try 
        {
            const res = await fetch(url, 
            {
                method,
                headers: 
                {
                    'x-api-key': 'reqres-free-v1', 
                    'Content-Type': 'application/json' 
                },
                body: JSON.stringify({ first_name: firstName, last_name: lastName, email, avatar })
            });
            const data = await res.json();

            if (res.ok) 
            {
                document.getElementById('search-input').value = '';
            
                if (isEditing) 
                {
                    const userIndex = allUsers.findIndex(u => u.id === editUserId);
                    if (userIndex !== -1) 
                    {
                        allUsers[userIndex] = 
                        { 
                            ...allUsers[userIndex], 
                            first_name: firstName, 
                            last_name: lastName, 
                            email, 
                            avatar 
                        };
                    }
                    showAlert(`User updated successfully. Status: ${res.status}`);
                } 
                else 
                {
                    const newUser = 
                    { 
                        ...data, 
                        id: parseInt(data.id), 
                        first_name: firstName, 
                        last_name: lastName, 
                        email: email, avatar: avatar 
                    };
                    allUsers.push(newUser);
                    showAlert(`User added successfully. Status: ${res.status}`);
                }

                localStorage.setItem('allUsersData', JSON.stringify(allUsers));
                filteredUsers = [...allUsers];
                const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
                renderPage(isEditing ? currentPage : totalPages);

            } 
            else 
            {
                showAlert(`Request failed. Status: ${res.status}`);
            }
        } 
        catch (error) 
        {
            showAlert("Network Error: Could not submit user data.");
        } 
        finally 
        {
            hideSpinner();
            closeFormModal();
        }
    }

    // Confirms and executes the deletion of a user
    async function confirmDelete() 
    {
        closeDeleteConfirmModal();
        if (!deleteUserId) return;

        showSpinner();
        try 
        {
            const res = await fetch(`https://reqres.in/api/users/${deleteUserId}`, 
            { 
                method: "DELETE",
                headers: 
                {  
                    "x-api-key": "reqres-free-v1"
                }
            });
            if (res.status === 204) 
            {
                allUsers = allUsers.filter(u => u.id !== deleteUserId);
                localStorage.setItem('allUsersData', JSON.stringify(allUsers));
                showAlert(`User deleted successfully. Status: ${res.status}`);
                handleSearch();
            } 
            else 
            {
                showAlert(`Deletion failed. Status: ${res.status}`);
            }
        } 
        catch (error) 
        {
            showAlert("Network Error: Could not delete user.");
        } 
        finally 
        {
            hideSpinner();
            deleteUserId = null;
        }
    }

    // Navigates between pages
    function changePage(direction) 
    {
        const newPage = currentPage + direction;
        renderPage(newPage);
    }

    // Shows the loading spinner
    function showSpinner() 
    { 
        document.getElementById('spinner-overlay').style.display = 'flex'; 
    }

    // Hides the loading spinner
    function hideSpinner() 
    { 
        document.getElementById('spinner-overlay').style.display = 'none'; 
    }

    // Opens the form modal to add a new user
    function openAddModal()
    {
        editUserId = null;
        document.getElementById('form-title').innerText = "Add User";
        document.getElementById("first-name").value = "";
        document.getElementById("last-name").value = "";
        document.getElementById("email").value = "";
        document.getElementById("avatar").value = "";
        document.getElementById("form-modal").style.display = "flex"
    }

    // Opens the form modal to edit an existing user
    function openEditModal(id,firstName,lastName,email,avatar)
    {
        editUserId=id;
        document.getElementById('form-title').innerText = "Edit User";
        document.getElementById("first-name").value = firstName;
        document.getElementById("last-name").value = lastName;
        document.getElementById("email").value = email;
        document.getElementById("avatar").value = avatar;
        document.getElementById("form-modal").style.display = "flex"
    }

    // Opens the confirmation dialog before deleting a user
    function openDeleteConfirmModal(id)
    {
        deleteUserId = id;
        document.getElementById('delete-confirm-message').innerText = `Are you sure you want to delete user ${id}?`;
        document.getElementById('delete-confirm-modal').style.display = 'flex'
    }

    // Closes the delete confirmation dialog
    function closeDeleteConfirmModal()
    {
        document.getElementById('delete-confirm-modal').style.display = 'none'
    }

    // Closes the main user form modal
    function closeFormModal()
    {
        document.getElementById("form-modal").style.display = "none"
    }

    // Displays a custom alert message to the user
    function showAlert(message)
    {
        document.getElementById("alert-message").innerText = message;
        document.getElementById("alert-modal").style.display = "flex"
    }

    // Closes the custom alert modal
    function closeAlertModal()
    {
        document.getElementById("alert-modal").style.display = "none"
    }

