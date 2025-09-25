const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('fileInput');
const dropInitial = document.getElementById('dropInitial');
const dropFile = document.getElementById('dropFile');
const fileName = document.getElementById('fileName');
const uploadBtn = document.getElementById('uploadBtn');
const previewImg = document.getElementById('previewImg');
let selectedFile = null;


// Drag & drop
['dragenter','dragover'].forEach(evt =>
  dropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropzone.classList.add('border-indigo-400');
  })
);
['dragleave','drop'].forEach(evt =>
  dropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropzone.classList.remove('border-indigo-400');
  })
);
dropzone.addEventListener('drop', (e) => {
  const file = e.dataTransfer.files?.[0];
  if (file) handleFile(file);
});

// Input manual
fileInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (file) handleFile(file);
  fileInput.value = ''; // reset
});

//preview
function handleFile(file) {
  if (!['image/jpeg','image/png','image/gif'].includes(file.type)) {
    alert('Formato no permitido. Solo JPG, PNG o GIF.');
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    alert('El archivo supera 2 MB.');
    return;
  }

  selectedFile = file;
  fileName.textContent = `Archivo seleccionado: ${file.name}`;

  // Crear preview
  const reader = new FileReader();
  reader.onload = (e) => {
    previewImg.src = e.target.result;
  };
  reader.readAsDataURL(file);

  dropInitial.classList.add('hidden');
  dropFile.classList.remove('hidden');
}

//Botón subir
uploadBtn.addEventListener('click', async () => {
  if (!selectedFile) return;
  if (!confirm(`¿Quieres subir "${selectedFile.name}"?`)) return;

  const fd = new FormData();
  fd.append('image', selectedFile);

  try {
    const res = await fetch('/upload', { method: 'POST', body: fd });
    const data = await res.json();

    if (!res.ok || !data.ok) throw new Error(data.error || 'Error al subir');

    alert('Imagen subida correctamente ✅');

    //Resetear dropzone
    selectedFile = null;
    previewImg.src = '';
    fileName.textContent = '';
    dropFile.classList.add('hidden');
    dropInitial.classList.remove('hidden');

    //Agregar imagen nueva a la galería dinámicamente
    const gallery = document.getElementById('gallery');
    const emptyMsg = document.getElementById('emptyMsg');
    if (emptyMsg) emptyMsg.remove();

    const card = document.createElement('div');
    card.className = "bg-white/10 backdrop-blur-md p-3 rounded-lg shadow-md flex flex-col items-center w-full";

    card.innerHTML = `
      <img src="${data.url}" alt="${data.filename}" 
          class="w-full max-h-48 object-contain rounded-md bg-black flex-shrink-0" />
      <p class="text-xs text-gray-300 truncate w-full text-center mt-2">${data.filename}</p>
      <div class="flex justify-center gap-2 w-full mt-auto pt-3">
        <button
          class="copyBtn px-3 py-1 text-xs bg-indigo-600 hover:bg-indigo-700 rounded text-white transition"
          data-url="${data.url}"
        >
          Copiar URL
        </button>
        <a
          href="${data.url}"
          download
          class="px-3 py-1 text-xs bg-green-600 hover:bg-green-700 rounded text-white transition"
        >
          Descargar
        </a>
      </div>
    `;

    gallery.prepend(card); //aparece primero en la galería


  } catch (err) {
    alert(err.message);
  }
});


// Delegación: escuchar clicks en botones de la galería
document.addEventListener('click', async (e) => {
  if (e.target.classList.contains('copyBtn')) {
    const url = window.location.origin + e.target.dataset.url;
    try {
      await navigator.clipboard.writeText(url);
      alert('✅ URL copiada: ' + url);
    } catch (err) {
      alert('No se pudo copiar la URL.');
    }
  }
});

