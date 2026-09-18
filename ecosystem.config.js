module.exports = {
  apps: [{
    name: 'temple-website',
    script: 'node_modules/.bin/next',
    args: 'start -p 3000',
    cwd: '/var/www/temple',
    env_file: '/var/www/temple/.env.production',
    instances: 1,
    exec_mode: 'fork',
    autorestart: true,
    watch: false,
    max_memory_restart: '1200M',
    node_args: '--max-old-space-size=1024',
    kill_timeout: 8000,
    listen_timeout: 12000,
  }]
};
