#!/bin/bash

set -e

DEPLOY_CLIENT="/Users/mykhailokolo/Documents/src/inner_projects/ai_labs_agent/client/deploy.sh"
PROJECT_FOLDER="/Users/mykhailokolo/Documents/src/inner_projects/liven_quiz"
PROJECT_NAME="liven-quiz"
SERVER_URL="${DEPLOY_SERVER_URL:-http://localhost:8000}"
API_KEY="${API_KEY}"
MEMORY="${MEMORY:-512Mi}"
CPU="${CPU:-1}"
PERMANENT="${PERMANENT:-false}"

if [ -z "$API_KEY" ]; then
    echo "Error: API_KEY environment variable required"
    exit 1
fi

if [ ! -f "$DEPLOY_CLIENT" ]; then
    echo "Error: Deployment client not found at $DEPLOY_CLIENT"
    exit 1
fi

if [ ! -d "$PROJECT_FOLDER" ]; then
    echo "Error: Project folder not found at $PROJECT_FOLDER"
    exit 1
fi

echo "Deploying $PROJECT_NAME to Cloud Run"
echo "Server: $SERVER_URL"
echo "Memory: $MEMORY"
echo "CPU: $CPU"
echo "Permanent: $PERMANENT"

bash "$DEPLOY_CLIENT" \
    --folder "$PROJECT_FOLDER" \
    --name "$PROJECT_NAME" \
    --memory "$MEMORY" \
    --cpu "$CPU" \
    --permanent "$PERMANENT" \
    --server "$SERVER_URL"

