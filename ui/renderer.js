// Tab switching
const tabButtons = document.querySelectorAll('.tab-button');
const tabContents = document.querySelectorAll('.tab-content');

tabButtons.forEach(button => {
  button.addEventListener('click', () => {
    const tabId = button.dataset.tab;

    // Update buttons
    tabButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');

    // Update content
    tabContents.forEach(content => content.classList.remove('active'));
    document.getElementById(`${tabId}-tab`).classList.add('active');
  });
});

// Load version on startup
window.electronAPI.getVersion().then(version => {
  document.getElementById('version-badge').textContent = `v${version}`;
});

// ==================== CONVERT TAB ====================

const convertInputBtn = document.getElementById('convert-input-btn');
const convertOutputBtn = document.getElementById('convert-output-btn');
const convertExecuteBtn = document.getElementById('convert-execute');
const convertInput = document.getElementById('convert-input');
const convertOutput = document.getElementById('convert-output');
const convertFormat = document.getElementById('convert-format');
const convertLog = document.getElementById('convert-output-log');
const convertDropZone = document.getElementById('convert-drop-zone');

// Drag and drop for convert input
convertDropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  e.stopPropagation();
  convertDropZone.classList.add('drag-over');
});

convertDropZone.addEventListener('dragleave', (e) => {
  e.preventDefault();
  e.stopPropagation();
  convertDropZone.classList.remove('drag-over');
});

convertDropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  e.stopPropagation();
  convertDropZone.classList.remove('drag-over');

  const files = e.dataTransfer.files;
  if (files.length > 0) {
    const file = files[0].path;
    convertInput.value = file;
    // Auto-suggest output path
    const ext = convertFormat.value === 'compressed-ply' ? 'compressed.ply' : convertFormat.value;
    const baseName = file.substring(0, file.lastIndexOf('.'));
    const outputPath = `${baseName}_converted.${ext}`;
    convertOutput.value = outputPath;
  }
});

convertInputBtn.addEventListener('click', async () => {
  const file = await window.electronAPI.selectFile({
    title: 'Select Input File',
    filters: [
      { name: 'Splat Files', extensions: ['ply', 'splat', 'ksplat', 'spz', 'sog'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  if (file) {
    convertInput.value = file;
    // Auto-suggest output path in same directory
    const ext = convertFormat.value === 'compressed-ply' ? 'compressed.ply' : convertFormat.value;
    const baseName = file.substring(0, file.lastIndexOf('.'));
    const outputPath = `${baseName}_converted.${ext}`;
    convertOutput.value = outputPath;
  }
});

convertOutputBtn.addEventListener('click', async () => {
  const ext = convertFormat.value === 'compressed-ply' ? 'compressed.ply' : convertFormat.value;
  const file = await window.electronAPI.saveFile({
    title: 'Save Output File',
    filters: [
      { name: 'Output File', extensions: ['*'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  if (file) convertOutput.value = file;
});

convertFormat.addEventListener('change', () => {
  if (convertInput.value) {
    const ext = convertFormat.value === 'compressed-ply' ? 'compressed.ply' : convertFormat.value;
    const baseName = convertInput.value.substring(0, convertInput.value.lastIndexOf('.'));
    const outputPath = `${baseName}_converted.${ext}`;
    convertOutput.value = outputPath;
  }
});

convertExecuteBtn.addEventListener('click', async () => {
  if (!convertInput.value || !convertOutput.value) {
    convertLog.textContent = 'Error: Please select input and output files';
    return;
  }

  convertLog.textContent = 'Converting...';
  convertExecuteBtn.classList.add('loading');
  convertExecuteBtn.disabled = true;

  try {
    // Just pass input and output - format is determined by extension
    const command = `"${convertInput.value}" "${convertOutput.value}" -w`;
    const result = await window.electronAPI.executeCommand(command);

    convertLog.textContent = `Success!\n\n${result.stdout || ''}${result.stderr || ''}`;
  } catch (error) {
    console.log(error);
    convertLog.textContent = `Error:\n${error.error || error}\n${error.stderr || ''}`;
  } finally {
    convertExecuteBtn.classList.remove('loading');
    convertExecuteBtn.disabled = false;
  }
});

// ==================== CLEAN TAB ====================

const cleanInputBtn = document.getElementById('clean-input-btn');
const cleanOutputBtn = document.getElementById('clean-output-btn');
const cleanExecuteBtn = document.getElementById('clean-execute');
const cleanInput = document.getElementById('clean-input');
const cleanOutput = document.getElementById('clean-output');
const cleanLog = document.getElementById('clean-output-log');

// Filter toggles
const filterBox = document.getElementById('filter-box');
const filterSphere = document.getElementById('filter-sphere');
const boxParams = document.getElementById('box-params');
const sphereParams = document.getElementById('sphere-params');

filterBox.addEventListener('change', () => {
  boxParams.style.display = filterBox.checked ? 'block' : 'none';
});

filterSphere.addEventListener('change', () => {
  sphereParams.style.display = filterSphere.checked ? 'block' : 'none';
});

cleanInputBtn.addEventListener('click', async () => {
  const file = await window.electronAPI.selectFile({
    title: 'Select Input File',
    filters: [
      { name: 'Splat Files', extensions: ['ply', 'splat', 'ksplat', 'spz', 'sog'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  if (file) {
    cleanInput.value = file;
    const baseName = file.substring(0, file.lastIndexOf('.'));
    cleanOutput.value = `${baseName}_cleaned.ply`;
  }
});

cleanOutputBtn.addEventListener('click', async () => {
  const file = await window.electronAPI.saveFile({
    title: 'Save Output File',
    filters: [
      { name: 'PLY Files', extensions: ['ply'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  if (file) cleanOutput.value = file;
});

cleanExecuteBtn.addEventListener('click', async () => {
  if (!cleanInput.value || !cleanOutput.value) {
    cleanLog.textContent = 'Error: Please select input and output files';
    return;
  }

  cleanLog.textContent = 'Processing...';
  cleanExecuteBtn.classList.add('loading');
  cleanExecuteBtn.disabled = true;

  try {
    const args = [];

    // Filtering
    if (document.getElementById('filter-nan').checked) {
      args.push('--filter-nan');
    }
    if (filterBox.checked) {
      const min = document.getElementById('box-min').value;
      const max = document.getElementById('box-max').value;
      if (min && max) {
        args.push(`--filter-box ${min},${max}`);
      }
    }
    if (filterSphere.checked) {
      const center = document.getElementById('sphere-center').value;
      const radius = document.getElementById('sphere-radius').value;
      if (center && radius) {
        args.push(`--filter-sphere ${center},${radius}`);
      }
    }

    // Transform
    const translate = document.getElementById('translate').value;
    const rotate = document.getElementById('rotate').value;
    const scale = document.getElementById('scale').value;

    if (translate) args.push(`--translate ${translate}`);
    if (rotate) args.push(`--rotate ${rotate}`);
    if (scale) args.push(`--scale ${scale}`);

    const command = `"${cleanInput.value}" "${cleanOutput.value}" ${args.join(' ')} -w`;
    const result = await window.electronAPI.executeCommand(command);

    cleanLog.textContent = `Success!\n\n${result.stdout || ''}${result.stderr || ''}`;
  } catch (error) {
    console.log(error);
    cleanLog.textContent = `Error:\n${error.error || error}\n${error.stderr || ''}`;
  } finally {
    cleanExecuteBtn.classList.remove('loading');
    cleanExecuteBtn.disabled = false;
  }
});

// ==================== GENERATE TAB ====================

const genScriptBtn = document.getElementById('gen-script-btn');
const genOutputBtn = document.getElementById('gen-output-btn');
const genExecuteBtn = document.getElementById('gen-execute');
const genScript = document.getElementById('gen-script');
const genOutput = document.getElementById('gen-output');
const genParams = document.getElementById('gen-params');
const genViewer = document.getElementById('gen-viewer');
const genLog = document.getElementById('gen-output-log');


genScriptBtn.addEventListener('click', async () => {
  const file = await window.electronAPI.selectFile({
    title: 'Select Generator Script',
    filters: [
      { name: 'JavaScript Module', extensions: ['mjs'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  if (file) {
    genScript.value = file;
    // Auto-suggest output in same directory as generator
    const baseName = file.substring(0, file.lastIndexOf('.'));
    genOutput.value = `${baseName}.ply`;
  }
});

genOutputBtn.addEventListener('click', async () => {
  const file = await window.electronAPI.saveFile({
    title: 'Save Output File',
    filters: [
      { name: 'PLY Files', extensions: ['ply'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  if (file) genOutput.value = file;
});

genExecuteBtn.addEventListener('click', async () => {
  const scriptContent = document.getElementById('gen-script-area').value;
  let scriptPath = genScript.value;

  if (!scriptPath && !scriptContent) {
    genLog.textContent = 'Error: Please select or provide a generator script.';
    return;
  }

  if (!genOutput.value) {
    genLog.textContent = 'Error: Please select an output file.';
    return;
  }

  genLog.textContent = 'Generating...';
  genExecuteBtn.classList.add('loading');
  genExecuteBtn.disabled = true;

  try {
    if (scriptContent) {
      scriptPath = await window.electronAPI.saveTempScript(scriptContent);
    }

    const args = [];

    // Add parameters
    const params = genParams.value.trim();
    if (params) {
      args.push(`-p ${params}`);
    }

    // Generate PLY
    const command = `"${scriptPath}" "${genOutput.value}" ${args.join(' ')} -w`;
    const result = await window.electronAPI.executeCommand(command);

    let output = `PLY Generated!\n\n${result.stdout || ''}${result.stderr || ''}`;

    // Generate HTML viewer if requested
    if (genViewer.checked) {
      const baseName = genOutput.value.substring(0, genOutput.value.lastIndexOf('.'));
      const viewerPath = `${baseName}.html`;
      const viewerCommand = `"${genOutput.value}" "${viewerPath}" -w`;
      const viewerResult = await window.electronAPI.executeCommand(viewerCommand);
      output += `\n\nHTML Viewer Generated!\n${viewerResult.stdout || ''}${viewerResult.stderr || ''}`;
    }

    genLog.textContent = output;
  } catch (error) {
    console.log(error);
    genLog.textContent = `Error:\n${error.error || error}\n${error.stderr || ''}`;
  } finally {
    genExecuteBtn.classList.remove('loading');
    genExecuteBtn.disabled = false;
  }
});