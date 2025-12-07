# Image Depositor

This repository provides a small web application and API that allow visitors to upload photos directly into a specific folder inside a GitHub repository (e.g., `nh48-api/photos`). It includes:

* A front‑end HTML form (`public/index.html`) for selecting the target folder (peak slug) and uploading a photo.
* A Node.js/Express backend (`server.js`) that lists available folders and commits uploaded files to GitHub via the REST API.

## Features

* **Drop‑down of folders** – The back‑end enumerates directories under the configured `UPLOAD_ROOT_PATH` in the target repository and populates a dropdown so users can choose which folder/peak the photo belongs to.
* **Photo upload** – Users can upload images (JPEG, PNG, etc.) directly from the browser. Files are stored in memory and then committed to the configured GitHub repo using the GitHub API.
* **Configurable via environment variables** – You can point the app at any repository and directory simply by setting a few environment variables. See `.env.example` for details.
* **No secret exposure on the front‑end** – The GitHub token remains on the server. The front‑end only communicates with your server’s endpoints.

## Quick start

1. Clone this repo or copy these files into your own `image-depositor` repository.
2. Install dependencies:

```bash
npm install
```

3. Copy `.env.example` to `.env` and fill in the required values:

* `GITHUB_TOKEN` – a personal access token (or GitHub App token) with permission to push to the target repository.
* `REPO_OWNER` – the owner/organization of the target repo (e.g. `natesobol`).
* `TARGET_REPO` – the name of the repo that contains the `photos` directory (e.g. `nh48-api`).
* `UPLOAD_ROOT_PATH` – the top‑level directory under which photo folders live (default: `photos`).

Example `.env`:

```dotenv
GITHUB_TOKEN=ghp_XXXXXXXXXXXXXXXX
REPO_OWNER=natesobol
TARGET_REPO=nh48-api
UPLOAD_ROOT_PATH=photos
```

4. Start the server:

```bash
npm start
```

5. Open your browser to `http://localhost:3000`. You should see the photo submission form. After selecting a folder and a file, click **Upload** to commit it to GitHub.

## How it works

The backend uses the `@octokit/rest` library to interact with GitHub. When a file is uploaded:

1. The server reads the file into memory via `multer`.
2. It sanitizes the filename and constructs a unique path inside the configured `UPLOAD_ROOT_PATH`.
3. It converts the buffer to base64 and calls `octokit.repos.createOrUpdateFileContents` to commit the file to GitHub.
4. The commit message identifies the target folder/slug and original filename.

The `/folders` endpoint lists subdirectories in the configured `UPLOAD_ROOT_PATH` by calling `octokit.repos.getContent`. Only entries with `type === 'dir'` are returned.

## Deploying

You can deploy this app as a small server or serverless function. Popular options include:

* **Vercel / Netlify Functions** – wrap the Express app using `serverless-http` or port the logic to their API handler interface.
* **AWS Lambda + API Gateway** – convert Express routes into Lambda handlers using e.g. `aws-serverless-express`.
* **Docker** – build a Docker image with Node.js and your code, then deploy on any container host.

Be sure to configure environment variables securely in your chosen platform.

## Security considerations

* Do not expose your GitHub token on the client.
* Consider adding authentication or CAPTCHA to the upload endpoint to prevent spam.
* Optionally restrict file types or file size.
* For large images, you may want to resize or compress them before committing to GitHub.

## License

This project is released under the MIT License. See `LICENSE` for details.