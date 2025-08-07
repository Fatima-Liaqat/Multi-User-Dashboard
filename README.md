# Multi-User Management Dashboard (AJAX & REST API)

A feature-rich, single-page dashboard for managing users by interacting with a live REST API. This application performs full CRUD (Create, Read, Update, Delete) operations asynchronously using AJAX, ensuring a smooth and responsive user experience with no page reloads.

# [#Multi-User-Dashboard](https://fatima-liaqat.github.io/Multi-User-Dashboard/)

### Key Features

*   **Full CRUD Operations:** Add, view, edit, and delete users dynamically.
*   **Live API Interaction:** All operations are performed by making requests to the `reqres.in` live test API.
*   **Asynchronous Updates:** The UI is updated instantly using AJAX (Fetch API) without needing to reload the page.
*   **Paginated Display:** Fetches and displays paginated user data with "Next" and "Previous" controls.
*   **User-Friendly Feedback:** Includes loading spinners during API calls and handles potential errors gracefully.
*   **Data Caching:** Uses `localStorage` to temporarily store fetched users for faster access on subsequent loads.

### Technologies Used

*   HTML5
*   CSS3
*   JavaScript (ES6)
*   AJAX (Fetch API)
*   REST API (`reqres.in`)
