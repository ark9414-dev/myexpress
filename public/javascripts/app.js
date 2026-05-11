const recordForm = document.getElementById('recordForm');
const searchInput = document.getElementById('searchInput');
const searchButton = document.getElementById('searchButton');
const recordsTableBody = document.getElementById('recordsTableBody');
const formStatus = document.getElementById('formStatus');
const submitButton = document.getElementById('submitButton');
const cancelEditButton = document.getElementById('cancelEditButton');

let editingRecordId = null;
let currentRecords = [];

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatPrice(value) {
  return new Intl.NumberFormat('zh-TW', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value));
}

function renderRecords(records) {
  if (!records.length) {
    recordsTableBody.innerHTML = '<tr><td colspan="4">尚無符合條件的資料。</td></tr>';
    return;
  }

  recordsTableBody.innerHTML = records
    .map((record) => `
      <tr>
        <td>${record.date}</td>
        <td>${escapeHtml(record.itemName)}</td>
        <td>${formatPrice(record.price)}</td>
        <td>
          <div class="row-actions">
            <button type="button" class="table-btn" data-action="edit" data-id="${record.id}">編輯</button>
            <button type="button" class="table-btn danger" data-action="delete" data-id="${record.id}">刪除</button>
          </div>
        </td>
      </tr>
    `)
    .join('');
}

function enterEditMode(record) {
  editingRecordId = record.id;
  recordForm.elements.date.value = record.date;
  recordForm.elements.itemName.value = record.itemName;
  recordForm.elements.price.value = record.price;
  submitButton.textContent = '儲存修改';
  cancelEditButton.hidden = false;
  setStatus(`正在編輯資料 #${record.id}`, 'info');
}

function leaveEditMode(message = '') {
  editingRecordId = null;
  submitButton.textContent = '新增資料';
  cancelEditButton.hidden = true;
  recordForm.reset();

  if (message) {
    setStatus(message, 'info');
  }
}

async function loadRecords(query = '') {
  const searchParams = new URLSearchParams();

  if (query.trim()) {
    searchParams.set('q', query.trim());
  }

  const response = await fetch(`/api/records?${searchParams.toString()}`);
  const data = await response.json();
  currentRecords = data.records || [];

  renderRecords(currentRecords);
}

function setStatus(message, type = 'info') {
  formStatus.textContent = message;
  formStatus.dataset.type = type;
}

recordForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const formData = new FormData(recordForm);
  const payload = {
    date: formData.get('date'),
    itemName: formData.get('itemName'),
    price: formData.get('price'),
  };

  try {
    const method = editingRecordId ? 'PUT' : 'POST';
    const endpoint = editingRecordId ? `/api/records/${editingRecordId}` : '/api/records';

    const response = await fetch(endpoint, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || '新增資料失敗');
    }

    const successMessage = editingRecordId ? '資料已更新。' : '資料已新增。';
    leaveEditMode();
    setStatus(successMessage, 'success');
    await loadRecords(searchInput.value);
  } catch (error) {
    setStatus(error.message, 'error');
  }
});

cancelEditButton.addEventListener('click', () => {
  leaveEditMode('已取消編輯。');
});

recordsTableBody.addEventListener('click', async (event) => {
  const targetButton = event.target.closest('button[data-action]');

  if (!targetButton) {
    return;
  }

  const action = targetButton.dataset.action;
  const id = Number.parseInt(targetButton.dataset.id, 10);
  const targetRecord = currentRecords.find((record) => record.id === id);

  if (!targetRecord) {
    setStatus('找不到指定資料，請重新整理後再試。', 'error');
    return;
  }

  if (action === 'edit') {
    enterEditMode(targetRecord);
    return;
  }

  if (action === 'delete') {
    if (!window.confirm(`確定要刪除「${targetRecord.itemName}」嗎？`)) {
      return;
    }

    try {
      const response = await fetch(`/api/records/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || '刪除失敗');
      }

      if (editingRecordId === id) {
        leaveEditMode();
      }

      setStatus('資料已刪除。', 'success');
      await loadRecords(searchInput.value);
    } catch (error) {
      setStatus(error.message, 'error');
    }
  }
});

searchButton.addEventListener('click', async () => {
  await loadRecords(searchInput.value);
});

searchInput.addEventListener('keydown', async (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    await loadRecords(searchInput.value);
  }
});

await loadRecords();