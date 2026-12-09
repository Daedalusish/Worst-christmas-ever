FROM node:26-bookworm

# System libraries Chromium needs for the Playwright tests. Installed at build
# time because sudo is blocked inside the running container.
# Keep the version in step with @playwright/test in package-lock.json.
RUN npx -y playwright@1.65.2 install-deps chromium \
    && rm -rf /var/lib/apt/lists/* /root/.npm
