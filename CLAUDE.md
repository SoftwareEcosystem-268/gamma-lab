# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a minimal static HTML website with automated CI/CD deployment to AWS EC2. The project consists of a single index.html file written in Thai language.

## Development Commands

### Local Testing
```bash
# Simply open index.html in a browser or use a local server
python -m http.server 8000  # or any static file server
```

### Deployment
Deployment is automatic via GitHub Actions when pushing to the main branch. The workflow:
1. Validates HTML structure (checks for required tags)
2. Deploys index.html to EC2 via SSH/SCP

## CI/CD Pipeline

The GitHub Actions workflow (`.github/workflows/ci.yml`) runs on every push to main:
- **Test job**: Validates HTML structure by checking for `<html>`, `<head>`, and `<body>` tags
- **Deploy job**: Deploys to EC2 using SSH and SCP actions

### Required GitHub Secrets
The deployment requires these secrets to be configured in the repository:
- `EC2_HOST`: EC2 instance hostname/IP
- `EC2_USER`: SSH username for EC2
- `EC2_SSH_KEY`: Private SSH key for authentication
- `DEPLOY_PATH`: Target directory path on EC2

## Architecture

**Static Site**: Single HTML file with embedded CSS and JavaScript references
- `index.html`: Main page with Thai language content
- References external `styles.css` and `script.js` (not currently present in repo)
- Basic semantic structure: header, navigation, main content sections, footer

## Deployment Process

When code is pushed to main:
1. HTML validation runs automatically
2. Old HTML/CSS/JS files are cleaned from the EC2 deploy path
3. New index.html is copied to the EC2 server

## Language Considerations

The website content is in Thai language. When making content changes, maintain Thai language consistency and proper UTF-8 encoding.