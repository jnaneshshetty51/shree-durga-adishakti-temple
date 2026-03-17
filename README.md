# Shree Durga Adishakti Temple

This project is a web application for the Shree Durga Adishakti Temple.

## Technologies Used
- **Frontend**: [Next.js](https://nextjs.org/)
- **ORM**: [Prisma](https://www.prisma.io/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Database**: Postgres
- **Authentication**: [NextAuth.js](https://next-auth.js.org/)

## Getting Started

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/jnaneshshetty51/shree-durga-adishakti-temple.git
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Environment Variables**:
    Create a `.env` file in the root directory and add the necessary configuration. You can use `env.example` as a template.

4.  **Database Migration**:
    ```bash
    npx prisma migrate dev
    ```

5.  **Run the development server**:
    ```bash
    npm run dev
    ```

## Scripts

- `npm run dev`: Starts the development server.
- `npm run build`: Builds the application for production.
- `npm run start`: Starts the production server.
- `npm run lint`: Runs ESLint for code quality.
- `npm run db:generate`: Generates Prisma client.
- `npm run db:push`: Pushes schema changes to the database.
- `npm run admin:create`: Creates an admin user.
