FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY site/ /usr/share/nginx/html/
# Default data, copied into the mounted data folder on first start if it is empty
COPY data/ /opt/default-data/
COPY seed-data.sh /docker-entrypoint.d/40-seed-data.sh
RUN chmod +x /docker-entrypoint.d/40-seed-data.sh && mkdir -p /usr/share/nginx/html/data
EXPOSE 80
