FROM rockylinux:9

# Install dependencies
RUN dnf update -y && dnf install -y --allowerasing \
    curl \
    wget \
    unzip \
    bash \
    ca-certificates \
    && dnf clean all

# Create user first
RUN groupadd -g 1001 nodejs && \
    useradd -r -u 1001 -g nodejs -s /bin/bash -m botuser

# Download and install Q CLI from zip (before Node.js to avoid conflicts)
RUN curl --proto '=https' --tlsv1.2 -sSf "https://desktop-release.q.us-east-1.amazonaws.com/latest/q-x86_64-linux.zip" -o "q.zip" && \
    unzip q.zip && \
    chmod +x q/bin/q q/bin/qchat q/bin/qterm && \
    cp q/bin/q /usr/local/bin/ && \
    cp q/bin/qchat /usr/local/bin/ && \
    cp q/bin/qterm /usr/local/bin/ && \
    rm -rf q.zip q/ && \
    chown root:root /usr/local/bin/q /usr/local/bin/qchat /usr/local/bin/qterm && \
    chmod 755 /usr/local/bin/q /usr/local/bin/qchat /usr/local/bin/qterm

# Install Node.js 18 (after Q CLI to avoid overwrite)
RUN curl -fsSL https://rpm.nodesource.com/setup_18.x | bash - && \
    dnf install -y nodejs

# Verify Q CLI installation (both q and qchat) as botuser
USER botuser
RUN q --version && \
    qchat --version
USER root
RUN ls -la /usr/local/bin/ | grep -E "(^.*q$|^.*qchat$|^.*qterm$)"

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy source code
COPY src/ ./src/
COPY config/config.yaml ./

# Create Q CLI configuration directory with proper permissions
RUN mkdir -p /home/botuser/.q /home/botuser/.q/cache && \
    chown -R botuser:nodejs /app /home/botuser && \
    chmod -R 755 /home/botuser

# Set Q CLI environment variables
ENV Q_CLI_CONFIG_DIR=/home/botuser/.q
ENV Q_CLI_CACHE_DIR=/home/botuser/.q/cache

USER botuser
CMD ["npm", "start"]
