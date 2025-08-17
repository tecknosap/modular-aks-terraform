# Use a smaller base image
FROM python:3.9-slim

# Create a non-root user
RUN adduser --disabled-password --gecos "" appuser

# Set the working directory inside the container
WORKDIR /usr/src/app

# Install build deps temporarily (if needed)
RUN apt-get update && apt-get install -y --no-install-recommends build-essential && rm -rf /var/lib/apt/lists/*

# Copy dependencies first for better layer caching
COPY app/requirements.txt ./

# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Remove build deps to reduce image size
RUN apt-get purge -y build-essential && apt-get autoremove -y && rm -rf /var/lib/apt/lists/*

# Copy only the application code
COPY app ./app

# Change to non-root user
USER appuser

# Expose the port the app runs on
EXPOSE 3000

# Use gunicorn for production serving; allow overriding workers/threads via env
ENV GUNICORN_WORKERS=2
ENV GUNICORN_THREADS=2
CMD ["sh", "-c", "gunicorn --bind 0.0.0.0:3000 app.app:app --workers ${GUNICORN_WORKERS} --threads ${GUNICORN_THREADS} --access-logfile -"]
