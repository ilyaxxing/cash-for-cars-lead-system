FROM busybox:1.37
COPY healthz /www/healthz
# A fresh Data volume may be root-owned. Grant only the photos directory to the app.
CMD ["sh", "-ec", "mkdir -p /data/uploads; if [ \"$(id -u)\" = 0 ]; then chown 10001:10001 /data/uploads; exec httpd -f -p 8000 -u 10001:10001 -h /www; fi; exec httpd -f -p 8000 -h /www"]
