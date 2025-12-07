// script.js
document.addEventListener('DOMContentLoaded', () => {
  const folderSelect = document.getElementById('folderSelect');
  const uploadForm = document.getElementById('uploadForm');
  const submitBtn = document.getElementById('submitBtn');
  const statusDiv = document.getElementById('status');

  // Fetch available folders from backend
  fetch('/folders')
    .then((r) => r.json())
    .then((data) => {
      folderSelect.innerHTML = '';
      if (Array.isArray(data.folders)) {
        data.folders.forEach((name) => {
          const opt = document.createElement('option');
          opt.value = name;
          opt.textContent = name;
          folderSelect.appendChild(opt);
        });
        folderSelect.removeAttribute('disabled');
        submitBtn.removeAttribute('disabled');
      } else {
        folderSelect.innerHTML = '<option value="">No folders found</option>';
      }
    })
    .catch((err) => {
      console.error('Error fetching folders:', err);
      folderSelect.innerHTML = '<option value="">Error loading folders</option>';
    });

  uploadForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const slug = folderSelect.value;
    const fileInput = document.getElementById('fileInput');
    const file = fileInput.files[0];
    if (!slug || !file) {
      alert('Please select a folder and choose a file.');
      return;
    }
    const formData = new FormData();
    formData.append('slug', slug);
    formData.append('file', file);
    submitBtn.disabled = true;
    statusDiv.hidden = false;
    statusDiv.textContent = 'Uploading…';
    fetch('/upload', {
      method: 'POST',
      body: formData,
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.success) {
          statusDiv.textContent = 'Upload successful! File path: ' + res.path;
        } else {
          statusDiv.style.color = '#ef4444';
          statusDiv.textContent = 'Upload failed: ' + (res.error || 'Unknown error');
        }
      })
      .catch((err) => {
        statusDiv.style.color = '#ef4444';
        statusDiv.textContent = 'Error: ' + err.message;
      })
      .finally(() => {
        submitBtn.disabled = false;
      });
  });
});