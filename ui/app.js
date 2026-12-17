/* Product UI logic. Talk to Rust: const r = await invoke("run_feature", { cmd, args }); Use Kit.* helpers for UX. */
(function () {
  "use strict";
  var invoke = window.__TAURI__ && window.__TAURI__.core ? window.__TAURI__.core.invoke : null;
  var $ = function (id) { return document.getElementById(id); };

  $("ai-setup").addEventListener("click", function () { window.Byok.open(); });

  // State
  var fileQueue = []; // {id, name, path, format}
  var nextId = 1;
  var outputDir = localStorage.getItem("morph_output_dir") || "";

  // Render the file queue list
  function renderQueue() {
    var list = $("#file-queue");
    list.textContent = "";
    if (fileQueue.length === 0) {
      list.innerHTML = '<p class="empty">No files in queue. Drag files here or click the button below.</p>';
      $("#convert-btn").disabled = true;
      return;
    }
    fileQueue.forEach(function (item) {
      var li = document.createElement("div");
      li.className = "list-item";
      var badgeClass = item.format === "unsupported" ? "badge warn" : "badge ok";
      var outPath = outputDir
        ? item.path.startsWith(outputDir)
          ? item.path
          : (outputDir + "/" + item.path.substring(item.path.lastIndexOf("/") + 1))
        : item.path;
      li.setAttribute('aria-label', item.name + ' ' + item.format + ' file'); li.innerHTML = '<span>' + item.name + '</span><span class="badge ' + badgeClass + '">' + item.format + '</span>';
      list.appendChild(li);
    });
    $("#convert-btn").disabled = false;
  }

  // Load saved output directory setting
  function loadOutputDir() {
    outputDir = localStorage.getItem("morph_output_dir") || "";
    // Ensure trailing separator for path joining
    if (outputDir && !outputDir.endsWith("/")) {
      outputDir += "/";
    }
  }

  // Save output directory setting
  function saveOutputDir(dir) {
    outputDir = dir;
    if (dir && !dir.endsWith("/")) {
      dir += "/";
    }
    localStorage.setItem("morph_output_dir", dir);
    loadOutputDir();
  }

  // Add file to queue after validation
  function addToQueue(file) {
    var ext = file.name.slice(file.name.lastIndexOf(".") + 1).toLowerCase();
    var supported = ["pdf", "heic", "mp4", "mp3", "jpg", "jpeg", "png", "docx"];
    var format = "unsupported";

    if (supported.includes(ext)) {
      format = ext; // simple mapping
    }

    fileQueue.push({ id: nextId++, name: file.name, path: file.path || file.name, format: format });
    renderQueue();
    window.Kit.toast("Added " + file.name + " to queue", "ok");
  }

  // Handle file drop/browse
  function handleFiles(files) {
    Array.from(files).forEach(function (file) {
      if (file.webkitRelativePath) return; // skip directory items
      addToQueue(file);
    });
  }

  // Drop zone setup using Kit.dropzone pattern
  var dropZone = $("#dropzone");
  if (dropZone) {
    var fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.hidden = true;
    fileInput.multiple = true;
    fileInput.accept = ".pdf,.heic,.mp4,.mp3,.jpg,.jpeg,.png,.docx";

    dropZone.appendChild(fileInput);

    ["dragenter", "dragover"].forEach(function (n) {
      dropZone.addEventListener(n, function (e) { e.preventDefault(); dropZone.classList.add("over"); });
    });
    ["dragleave", "drop"].forEach(function (n) {
      dropZone.addEventListener(n, function (e) { e.preventDefault(); dropZone.classList.remove("over"); });
    });

    dropZone.addEventListener("drop", function (e) {
      if (e.dataTransfer && e.dataTransfer.files) {
        handleFiles(Array.from(e.dataTransfer.files));
      }
    });

    fileInput.addEventListener("change", function () {
      handleFiles(Array.from(fileInput.files));
    });

    // Click-to-browse
    dropZone.addEventListener("click", function (e) {
      if (e.target !== dropZone) return;
      fileInput.click();
    });

    dropZone.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInput.click(); }
    });
  }

  // Load saved setting on init
  loadOutputDir();

  // Convert button handler
  $("convert-btn").addEventListener("click", function () {
    if (!invoke) { window.Kit.toast("Open the installed app to run this.", "bad"); return; }

    if (fileQueue.length === 0) {
      window.Kit.toast("No files in queue", "warn");
      return;
    }

    // Process files sequentially
    function processNext(index) {
      if (index >= fileQueue.length) {
        window.Kit.toast("Batch complete", "ok");
        return;
      }

      var item = fileQueue[index];
      if (item.format === "unsupported") {
        window.Kit.toast("Unsupported format: " + item.name, "bad");
        processNext(index + 1);
        return;
      }

      // Determine output path: use stored output dir, or source file's directory
      var sourceDir = item.path.substring(0, item.path.lastIndexOf("/") + 1);
      var baseName = item.path.substring(item.path.lastIndexOf("/") + 1);
      var finalOutputDir = outputDir || sourceDir;
      var output_path = finalOutputDir + baseName + "." + item.format;

      window.Kit.busy($("convert-btn"), invoke("run_feature", {
        cmd: "convert_file",
        args: {
          input_path: item.path,
          output_path: output_path,
          target_format: item.format
        }
      }).then(function (r) {
        window.Kit.toast("Converted " + item.name, "ok");
        processNext(index + 1);
      }).catch(function (e) {
        window.Kit.toast("Error converting " + item.name + ": " + String(e), "bad");
        processNext(index + 1);
      }));

      processNext(0);
    }

    processNext(0);
  });

  // Settings: output directory selector
  var modal = document.getElementById("settings-modal");
  var outputDirInput = document.getElementById("output-dir");
  var modalCancel = document.getElementById("modal-cancel");
  var modalOk = document.getElementById("modal-ok");

  function showSettingsModal() {
    outputDirInput.value = outputDir || "";
    modal.showModal();
  }

  function hideSettingsModal() {
    modal.close();
  }

  $("settings-btn").addEventListener("click", showSettingsModal);

  modalCancel.addEventListener("click", hideSettingsModal);

  modalOk.addEventListener("click", function () {
    var dir = outputDirInput.value.trim();
    if (dir) {
      saveOutputDir(dir);
    } else {
      // Use source file directory (clear output dir)
      saveOutputDir("");
    }
    window.Kit.toast("Output directory set to: " + (dir || "source file directory"), "ok");
    renderQueue();
    hideSettingsModal();
  });

  // Close modal on overlay click
  modal.addEventListener("close", function () {
    // Already handled
  });

  // Initialize: show empty state
  renderQueue();
})();
