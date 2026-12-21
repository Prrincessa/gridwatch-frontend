## Gridwatch-frontend

### 1. Project Overview

GridWatch GH is a community power outage log and backup planner for Ghana ("dumsor"). Users log in first, then can post live power status reports for their neighbourhood, filter the feed by area, status and recency, confirm other people's reports, read safety and energy-saving tips with bookmarks, view a 24-hour summary for an area, and read official advisories.

The outage feed is split into two sections, **Southern Ghana** and **Northern Ghana**, showing the five most recent reports in each section. The profile page displays the user's details and recent outages in their neighbourhood. Admin users have additional tools to verify or remove reports, publish and edit advisories, manage users and view platform metrics.

This repository contains the frontend built with **HTML, CSS and JavaScript**. It communicates with the backend REST API hosted separately.

### 2. Deployment Links

| Part | Platform | Link |
|---|---|---|
| Frontend | GitHub Pages | https://prrincessa.github.io/gridwatch-frontend/ |
| Backend API | Render | https://dashboard.render.com/web/srv-dck27ll6e07s73ek1ml0 |
| Backend Repository | GitHub | https://github.com/Prrincessa/gridwatch-backend |

### 3. Login Details

Use the demo accounts provided separately for assessment. Do not publish active passwords or private credentials in a public repository.

| Role | Email | Password |
|---|---|---|
| Admin | Use the demo admin email supplied for assessment | Provided separately |
| Normal User | Register an account through the application | Set during registration |

### 4. Implemented Features

- Registration and login, with the login page displayed first.
- Set city, neighbourhood and backup setup.
- Edit profile details.
- Profile page showing recent outages in the user's neighbourhood.
- Post power status reports.
- Outage feed divided into Southern Ghana and Northern Ghana.
- Search and filter the feed by area, status and recency.
- Confirm or upvote reports.
- Safety and energy-saving tips with category filtering.
- Bookmark helpful tips and view saved bookmarks.
- Area summary of recent reports.
- Official advisories page.
- Admin-only tab and moderation controls.
- Admin verification or removal of reports.
- Admin publishing and editing of advisories.
- Platform metrics for administrators.
- Manage Users page, including deletion of normal user accounts with safeguards.

### 5. Outage Feed Sections

The Outage Feed is divided into **Southern Ghana** and **Northern Ghana**.

Each section initially displays its five most recent reports and provides a **Show all** option when more reports are available.

Sample reports include their region in the note. User reports are grouped using their city. Tamale, Bolgatanga and Wa, for example, appear in the northern section, while other cities appear in the southern section.

Area, status and recency filters apply to both sections.

### 6. Admin Tools

- **Platform Metrics:** Displays total reports, active outage areas (areas with an outage report in the last 24 hours), and registered users.
- **Advisories:** Allows administrators to publish a new official advisory or edit an existing advisory.
- **Moderation:** Administrators can verify or remove reports from the Outage Feed.
- **Manage Users:** Administrators can view users and delete normal user accounts. Deleting a user also removes their reports, confirmations and bookmarks. Admin accounts and the currently logged-in admin account are protected.

### 7. Installation Instructions

#### Step 1: Clone the Repository

```bash
git clone https://github.com/Prrincessa/gridwatch-frontend.git
```

#### Step 2: Configure the Backend API

Open `app.js` and check that the API base URL points to the deployed backend:

```javascript
const API_BASE_URL = "https://gridwatch-backend-jok6.onrender.com";
```

For local backend development, change the URL to the local server address and port configured by the backend.

#### Step 3: Run the Frontend

Open `index.html` in a browser or use the VS Code **Live Server** extension.

### 8. Project Files

| File | Purpose |
|---|---|
| `index.html` | Page structure for the application views. |
| `style.css` | Layout, visual styling and colours. |
| `app.js` | Login, API requests and frontend page logic. |

### 9. AI Accountability and Attribution Log

**AI tool used:** Claude (Anthropic).

The development of GridWatch GH involved my own work and AI assistance. I initially developed parts of the frontend code myself using HTML, CSS and JavaScript, drawing from the coding structure I had previously used in my Student Registration Portal. This included parts of the HTML document setup, the head section, navigation structure, page layout and the linking of the CSS and JavaScript files.

I then provided this existing code to Claude and instructed it to maintain the same structure and coding style when making changes. Rather than starting the frontend from scratch, Claude worked with the code I had already written, modifying certain sections, adding new elements and functionality, and removing or adjusting parts where necessary to meet the requirements of GridWatch GH.

#### My Contribution 

I wrote parts of the initial frontend code and established the coding format and structure. I provided the project direction, identified the required pages and features, selected the charcoal, silver and gold colour scheme, planned the Northern and Southern Ghana feed sections, and made decisions about the profile page.

I also configured the frontend and backend connection, set up the repository and deployment, reviewed the changes, and tested the application.

### AI Assistance 

Claude assisted by modifying and extending the initial code I provided. It helped develop additional HTML sections, CSS styling and JavaScript functionality, and assisted with implementing features such as authentication, outage reporting, filtering, bookmarks, report confirmations and admin tools.

It also helped with troubleshooting and improving code organization.

### 10. AI Contribution and My Involvement

| Development Task | My Involvement and Contribution |
|---|---|
| Initial HTML structure | I wrote parts of the initial document structure, including the head section, navigation, page layout and file links. Claude modified and extended the code. |
| CSS and JavaScript format | I provided existing examples and instructed Claude to follow the coding style and organization I had already used. |
| Pages and project structure | I identified the pages and features and decided how the frontend files should be organized. |
| Interface design | I selected the charcoal, silver and gold colour scheme and decided on the general layout. |
| Northern and Southern feed | I proposed the two feed sections and checked the placement of sample reports and user posts. |
| Authentication and admin features | I specified the login-first approach and tested admin and normal-user access. |
| Profile, filters, tips and bookmarks | I identified the required functionality and tested the features on the live application. |
| Frontend/backend connection | I configured the API address and used the browser console and Network tab to investigate connection problems. |
| Deployment | I set up the GitHub repository and GitHub Pages deployment and checked the live application. |

#### 11. Personal Reflection

One important part of this project was using the structure and coding style I had already practised in my Student Registration Portal. Instead of asking Claude to create the frontend using an entirely different format, I provided my existing HTML, CSS and JavaScript examples and instructed it to follow that structure when making changes and adding features.

This helped me maintain a coding style I was familiar with while expanding my knowledge of how to build a more complete application.

**Overall contribution: 60% personal work and 40% AI assistance.**

This percentage represents my estimate of the division of work on the project.
