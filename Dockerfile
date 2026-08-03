# ─────────────────────────────────────────────────────────────────────────────
# Laxmi Khilnani — Portfolio | Dockerfile
# Static site served via nginx (no custom config needed for managed platforms)
#
# For Northflank / any managed container host:
#   docker build -t laxmi-portfolio .
#   docker run -p 3000:80 laxmi-portfolio
#
# For GitHub Pages: NO Docker needed — just enable Pages in repo Settings.
# ─────────────────────────────────────────────────────────────────────────────

FROM nginx:alpine

# Remove default nginx placeholder page
RUN rm -rf /usr/share/nginx/html/*

# Copy the entire static site
COPY . /usr/share/nginx/html/

# Port 80 — Northflank / cloud platforms map this automatically
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
