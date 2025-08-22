# Tanstack CRUD Application

A modern, full-featured CRUD (Create, Read, Update, Delete) application built with React and the Tanstack ecosystem, featuring Material-UI components and a responsive design.

## 🚀 Features

- **Complete CRUD Operations**: Create, read, update, and delete users
- **Tanstack Query**: Efficient data fetching, caching, and state management
- **Tanstack Table**: Feature-rich data table with sorting, pagination, and search
- **Tanstack Form**: Form handling with validation and error management
- **Tanstack Router**: Modern routing with type-safe navigation
- **Material-UI**: Beautiful, responsive UI components
- **Search & Filtering**: Real-time search across user data
- **Responsive Design**: Mobile-friendly interface
- **Mock API**: Simulated backend with realistic delays

## 🛠️ Tech Stack

- **Frontend**: React 19, JSX
- **State Management**: Tanstack Query (React Query)
- **Routing**: Tanstack Router
- **Forms**: Tanstack Form
- **Tables**: Tanstack Table
- **UI Framework**: Material-UI (MUI) v6
- **Build Tool**: Vite
- **Package Manager**: pnpm
- **Styling**: Material-UI + CSS

## 📦 Installation

1. **Clone the repository** (if applicable)
2. **Install dependencies**:
   ```bash
   pnpm install
   ```

## 🚀 Running the Application

### Development Mode
```bash
pnpm dev
```
The application will open at `http://localhost:3000`

### Build for Production
```bash
pnpm build
```

### Preview Production Build
```bash
pnpm preview
```

### Run Tests
```bash
pnpm test
```

### Storybook
```bash
pnpm storybook
```

## 🏗️ Project Structure

```
src/
├── components/          # React components
│   ├── UsersList.jsx   # Main users table with CRUD operations
│   ├── UserForm.jsx    # Create/Edit user form
│   └── UserDetail.jsx  # User detail view
├── services/           # API services
│   └── api.js         # Mock API implementation
├── App.jsx            # Main app with routing
├── main.jsx           # Application entry point
├── index.css          # Global styles
└── MOCK_DATA.json     # Sample user data
```

## 🔧 API Endpoints

The application uses a mock API service that simulates real backend operations:

- `GET /users` - Fetch all users
- `GET /users/:id` - Fetch user by ID
- `POST /users` - Create new user
- `PUT /users/:id` - Update existing user
- `DELETE /users/:id` - Delete user
- `GET /users/search?q=query` - Search users

## 📱 Features

### Users List (`/`)
- Display users in a responsive table
- Search functionality (by name, email)
- Pagination (5, 10, 25, 50 rows per page)
- Sortable columns
- Action buttons for each user (View, Edit, Delete)
- Delete confirmation dialog

### Create User (`/create`)
- Form with validation
- Real-time error feedback
- Responsive grid layout
- Success/error notifications

### Edit User (`/edit/:userId`)
- Pre-populated form with existing data
- Same validation as create form
- Optimistic updates

### User Detail (`/user/:userId`)
- Comprehensive user information display
- Quick action buttons
- Delete functionality
- Responsive layout

## 🎨 UI Components

- **Material-UI Components**: Buttons, TextFields, Tables, Cards, etc.
- **Responsive Grid**: Adapts to different screen sizes
- **Loading States**: Spinners and skeleton loaders
- **Notifications**: Snackbars for user feedback
- **Confirmation Dialogs**: For destructive actions
- **Icons**: Material Design icons throughout

## 🔍 Search & Filtering

- Real-time search as you type
- Searches across first name, last name, and email
- Debounced search to prevent excessive API calls
- Results update automatically

## 📊 Data Management

- **Tanstack Query**: Automatic caching and background updates
- **Optimistic Updates**: Immediate UI feedback
- **Error Handling**: Graceful error states and user notifications
- **Loading States**: Loading indicators for better UX

## 🚦 Routing

- **Tanstack Router**: Modern, type-safe routing
- **Nested Routes**: Organized route structure
- **Navigation Guards**: Proper route protection
- **Deep Linking**: Direct access to specific pages

## 🧪 Testing

The project includes:
- **Vitest**: Fast unit testing
- **Playwright**: Browser testing
- **Storybook**: Component development and testing

## 📱 Responsive Design

- Mobile-first approach
- Responsive grid system
- Touch-friendly interactions
- Adaptive layouts for different screen sizes

## 🎯 Future Enhancements

- Real backend integration
- User authentication
- Role-based access control
- Bulk operations
- Export functionality
- Advanced filtering
- Real-time updates
- Offline support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🆘 Support

If you encounter any issues or have questions:
1. Check the console for error messages
2. Verify all dependencies are installed
3. Ensure you're using the correct Node.js version
4. Check the browser's developer tools for any runtime errors

---

**Built with ❤️ using the Tanstack ecosystem and Material-UI**
