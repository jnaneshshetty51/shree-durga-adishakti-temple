# Admin Subdomain Setup Guide

This project uses a separate admin portal accessible via the subdomain `admin.shreedurgaadishakthi.in`.

## Architecture

The admin portal is separated from the main site:
- **Main Site**: `shreedurgaadishakthi.in` (or `localhost:3000` in development)
- **Admin Portal**: `admin.shreedurgaadishakthi.in` (or `admin.localhost:3000` in development)

## How It Works

1. **Subdomain Routing**: Next.js rewrites automatically map root-level routes on the admin subdomain to `/admin/*` routes internally
2. **Middleware Protection**: All admin routes require authentication and admin role
3. **Cookie Sharing**: NextAuth cookies are configured to work across subdomains using `.shreedurgaadishakthi.in` domain

## Development Setup

### Local Development

1. **Update your hosts file** (for macOS/Linux):
   ```bash
   sudo nano /etc/hosts
   ```
   
   Add this line:
   ```
   127.0.0.1 admin.localhost
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

3. **Access the admin portal**:
   - Main site: http://localhost:3000
   - Admin portal: http://admin.localhost:3000

### Environment Variables

Update your `.env` file with:

```env
# Main site URL
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Admin subdomain URL (for development)
NEXT_PUBLIC_ADMIN_URL=http://admin.localhost:3000

# NextAuth configuration
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000
```

## Production Setup

### DNS Configuration

1. **Add A record** for the admin subdomain pointing to your server IP:
   ```
   admin.shreedurgaadishakthi.in  A  YOUR_SERVER_IP
   ```

2. **SSL Certificate**: Ensure your SSL certificate includes the admin subdomain (wildcard or SAN certificate)

### Environment Variables (Production)

```env
# Main site URL
NEXT_PUBLIC_SITE_URL=https://shreedurgaadishakthi.in

# Admin subdomain URL
NEXT_PUBLIC_ADMIN_URL=https://admin.shreedurgaadishakthi.in

# NextAuth configuration
NEXTAUTH_SECRET=your-production-secret-key
NEXTAUTH_URL=https://shreedurgaadishakthi.in
```

### Nginx Configuration (if using Nginx)

```nginx
# Main site
server {
    listen 80;
    server_name shreedurgaadishakthi.in www.shreedurgaadishakthi.in;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Admin subdomain
server {
    listen 80;
    server_name admin.shreedurgaadishakthi.in;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Features

### Automatic Redirects

- Accessing `/admin/*` routes on the main domain automatically redirects to the admin subdomain
- Root path (`/`) on admin subdomain redirects to `/dashboard` (if authenticated) or `/login`

### Authentication

- Admin authentication is required for all routes on the admin subdomain (except `/login`)
- Sessions are shared across subdomains via cookie domain configuration
- Failed login attempts are rate-limited (5 attempts per 15 minutes per email)

### Security

- All admin routes are protected by middleware
- Cookies are secure and httpOnly in production
- CSRF protection via NextAuth
- Rate limiting on authentication endpoints

## Admin Portal Routes

All admin routes are accessible via clean URLs on the admin subdomain:

- `/login` - Admin login page
- `/dashboard` - Admin dashboard
- `/deities` - Manage deities
- `/events` - Manage events
- `/rituals` - Manage rituals
- `/gallery` - Manage gallery
- `/donations` - View donations
- `/enquiries` - View enquiries
- `/admissions` - View admission enquiries
- `/users` - Manage users
- `/settings` - Admin settings

## Troubleshooting

### Cookies not working across subdomains

- Ensure `NODE_ENV=production` in production
- Verify cookie domain is set to `.shreedurgaadishakthi.in` (check browser DevTools)
- Check that both domains are using HTTPS in production

### Redirect loops

- Clear browser cookies
- Verify middleware logic isn't conflicting
- Check that rewrites in `next.config.mjs` are correct

### Subdomain not resolving

- Verify DNS records are correct
- Check that your server is listening on the correct port
- Ensure reverse proxy (if used) is configured correctly

## Testing

To test the admin subdomain setup:

1. **Test main domain redirect**:
   - Visit `http://localhost:3000/admin/dashboard`
   - Should redirect to `http://admin.localhost:3000/dashboard`

2. **Test admin subdomain access**:
   - Visit `http://admin.localhost:3000/dashboard`
   - Should show login page if not authenticated
   - Should show dashboard if authenticated

3. **Test authentication**:
   - Login on admin subdomain
   - Verify session works across page navigations
   - Check that cookies are set correctly
