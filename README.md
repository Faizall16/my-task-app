# Task Manager

A modern, responsive task management application built with Next.js, TypeScript, and Tailwind CSS. This application helps you organize, prioritize, and track your tasks efficiently.

## Features

- **Smart Caching**: TanStack Query provides intelligent caching and background updates
- **Optimistic Updates**: UI updates immediately while API calls happen in background
- **Automatic Retries**: Failed requests are automatically retried with exponential backoff
- **Background Sync**: Data stays fresh with automatic background refetching
- **Offline Support**: Cached data available even when offline
- **Performance**: Efficient data fetching with request deduplication

## Technology Stack

- **Frontend**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **State Management**: TanStack Query (React Query) for server state
- **API Integration**: RESTful API service layer with automatic caching
- **Backend**: NestJS API (separate repository)
- **Database**: PostgreSQL with TypeORM
- **Icons**: React Icons
- **Fonts**: Geist Sans & Geist Mono

## Prerequisites

- Node.js 18+
- npm or yarn
- **Backend API**: NestJS backend running (see [Backend Repository](https://github.com/HeruHerdiansyah/test-corenglish))

## Local Development Setup

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd my-task-app

# Install dependencies
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
# Copy the environment template
cp env.local .env.local

# Edit .env.local and configure your API URL
NEXT_PUBLIC_API_URL=http://localhost:3000
```

**Important**: The `NEXT_PUBLIC_API_URL` environment variable must be set to point to your running NestJS backend API. If you're running the backend locally, this should be `http://localhost:3000`.

### 3. Start the Backend API

From the backend repository ([https://github.com/HeruHerdiansyah/test-corenglish](https://github.com/HeruHerdiansyah/test-corenglish)):

```bash
# Option 1: Using Docker
docker-compose up --build

# Option 2: Using npm
npm run start:dev
```

### 4. Run the Development Server

```bash
npm run dev
```

The application will be available at [http://localhost:3001](http://localhost:3001) (or the port shown in your terminal).

### 5. Build for Production

```bash
# Build the application
npm run build

# Start the production server
npm start
```

## Testing

Currently, this project does not include automated tests. To implement testing, you can add:

```bash
# Install testing dependencies
npm install --save-dev jest @testing-library/react @testing-library/jest-dom

# Add test scripts to package.json
"scripts": {
  "test": "jest",
  "test:watch": "jest --watch"
}
```

## Deployment

### Vercel Deployment

This application is designed to be deployed on Vercel:

1. **Connect Repository**: Link your GitHub repository to Vercel
2. **Configure Environment Variables**: Set `NEXT_PUBLIC_API_URL` in Vercel dashboard
3. **Deploy**: Vercel will automatically build and deploy on every push

**Deployed Application**: [Your Vercel App URL] (replace with actual URL)

### Environment Variables for Production

Ensure these environment variables are set in your production environment:

- `NEXT_PUBLIC_API_URL`: Your production API endpoint

## Design Choices and Assumptions

### 1. **Simplified Task Model**

- Removed priority and category fields to focus on core functionality
- Status simplified to: `TO_DO`, `IN_PROGRESS`, `DONE`
- Description field is optional

### 2. **UI Framework Decision**

- **Chosen**: Tailwind CSS over Chakra UI
- **Reason**: Better compatibility with Next.js 15 and simpler setup
- **Alternative**: Could use Chakra UI v3 with proper configuration

### 3. **Data Fetching Strategy**

- **TanStack Query**: Chosen for superior caching and state management
- **Optimistic Updates**: UI responds immediately for better UX
- **Background Sync**: Keeps data fresh without blocking user interactions

### 4. **API Integration Approach**

- **RESTful Design**: Simple, predictable API endpoints
- **Automatic Mapping**: Frontend automatically converts between frontend/backend data structures
- **Error Handling**: Comprehensive error handling with user-friendly messages

### 5. **Responsive Design**

- **Mobile-First**: Designed for mobile devices first, then enhanced for larger screens
- **Grid Layout**: Responsive grid that adapts to different screen sizes
- **Touch-Friendly**: Buttons and interactions optimized for touch devices

## API Integration

This application is designed to work with the NestJS backend API from [https://github.com/HeruHerdiansyah/test-corenglish](https://github.com/HeruHerdiansyah/test-corenglish).

### API Endpoints

| Method | Endpoint   | Description                                   |
| ------ | ---------- | --------------------------------------------- |
| POST   | /tasks     | Create a new task                             |
| GET    | /tasks     | Get all tasks (with filtering and pagination) |
| GET    | /tasks/:id | Get a specific task by ID                     |
| PATCH  | /tasks/:id | Update a task                                 |
| DELETE | /tasks/:id | Delete a task                                 |

### Data Mapping

The frontend automatically maps between frontend and backend data structures:

- **Status Mapping**:
  - Frontend: `DONE` ↔ Backend: `DONE`
  - Frontend: `TO_DO` ↔ Backend: `TO_DO`

## Project Structure

```
src/
├── app/                    # Next.js app directory
├── components/             # React components
│   ├── TaskManager.tsx    # Main orchestrator
│   ├── TaskForm.tsx       # Add/edit form
│   ├── TaskCard.tsx       # Individual task display
│   ├── TaskList.tsx       # Task list container
│   └── TaskFilters.tsx    # Search and filters
├── hooks/                  # Custom hooks
│   ├── useTaskQueries.ts  # TanStack Query hooks for tasks
│   └── useTaskFilters.ts  # Filter management hook
├── providers/              # Context providers
│   └── QueryProvider.tsx  # TanStack Query provider
├── services/               # API services
│   ├── api.ts             # Base API service
│   └── taskService.ts     # Task-specific API operations
└── types/                  # TypeScript definitions
    └── task.ts            # Task interfaces
```

## Usage

### Adding a Task

1. Click the "+ Add New Task" button
2. Fill in the task details:
   - **Title** (required): Brief description of the task
   - **Description** (optional): Detailed explanation
3. Click "Add Task" to save

### Managing Tasks

- **Complete/Incomplete**: Click the status button (○/✓) to toggle
- **Edit**: Click the "Edit" button to modify task details
- **Delete**: Click the "Delete" button (with confirmation)

### Finding Tasks

- **Search**: Use the search bar to find tasks by title or description
- **Filters**: Use dropdown filters to narrow down tasks by status
- **Clear Filters**: Click "Clear All Filters" to reset all filters

## Error Handling

The application includes comprehensive error handling:

- **Network Errors**: Automatic retry options
- **Validation Errors**: User-friendly error messages
- **Loading States**: Visual feedback during operations
- **Error Recovery**: Clear error messages with retry options

## TanStack Query Integration

This application uses **TanStack Query** (formerly React Query) for superior data fetching and state management:

### 🔄 **How It Works**

1. **Data Fetching**: `useTasks()` hook automatically fetches and caches task data
2. **Mutations**: `useCreateTask()`, `useUpdateTask()`, `useDeleteTask()` handle CRUD operations
3. **Optimistic Updates**: UI updates immediately, then syncs with server
4. **Background Sync**: Data refreshes automatically when needed
5. **Error Recovery**: Failed operations automatically retry with exponential backoff

### 📊 **Query Keys Structure**

```typescript
export const taskKeys = {
  all: ["tasks"],
  lists: () => [...taskKeys.all, "list"],
  list: (filters) => [...taskKeys.lists(), filters],
  details: () => [...taskKeys.all, "detail"],
  detail: (id) => [...taskKeys.details(), id],
};
```

This structure enables efficient cache invalidation and updates across the application.

## Troubleshooting

### Common Issues

1. **API Connection Errors**: Ensure your backend is running and `NEXT_PUBLIC_API_URL` is correct
2. **Build Errors**: Clear `.next` folder and reinstall dependencies
3. **Port Conflicts**: Change the port in `package.json` scripts if needed

### Getting Help

- Check the [Next.js documentation](https://nextjs.org/docs)
- Review the [TanStack Query documentation](https://tanstack.com/query/latest)
- Check the backend repository for API documentation

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Backend API from [HeruHerdiansyah/test-corenglish](https://github.com/HeruHerdiansyah/test-corenglish)
- Data management with [TanStack Query](https://tanstack.com/query/latest)
- Fonts from [Vercel](https://vercel.com/font)
