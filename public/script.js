const uploadForm = document.getElementById("#uploadForm");
const fileInput = document.getElementById("#fileInput");
const fileNameLabel = document.getElementById("#fileName");
const uploadResult = document.getElementById("#uploadResult");
const generateCodeSpan = document.getElementById("#generateCode");
const copyBtn = document.getElementById("#copyBtn");

const downloadForm = document.getElementById("downloadForm");
const codeInput = document.getElementById("codeInput");
const downloadError = document.getElementById("downloadError");

fileInput.addEventListener("change", () => {
  if (e.target.files.length > 0) {
    fileNameLabel.textContent = e.target.files[0].name;
  } else {
    fileNameLabel.textContent = "No file chosen";
  }
});

uploadForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData();
  formData.append("file", fileInput.files[0]);
  try {
    const response = await fetch("/upload", {
      method: "POST",
      body: formData,
    });
    if (!response.ok) {
      throw new Error("Network response was not ok");
    }
    const data = await response.json();

    generateCodeSpan.textContent = data.code;
    uploadResult.classList.remove("hidden");

    uploadForm.reset();
    fileNameLabel.textContent = "No file chosen";
  } catch (error) {
    console.error("Error uploading file:", error);
    uploadResult.textContent = "Error uploading file. Please try again.";
  }
});

copyBtn.addEventListener("click", () => {
  const code = generateCodeSpan.textContent;
  navigator.clipboard.writeText(code).then(() => {
    alert("Code copied to clipboard!");
  });
});

downloadForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const code = codeInput.value.trim();

  downloadError.classList.add("hidden");

  if (!code) {
    return;
  }
  try {
    const response = await fetch(`/download/${code}`);

    if (response.status === 404) {
      downloadError.textContent =
        "File not found. Please check the code and try again.";
      downloadError.classList.remove("hidden");
      return;
    }
    if (!response.ok) {
      throw new Error("Network response was not ok");
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `file-${code}`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  } catch (error) {
    console.error(error);
    downloadError.textContent = "Error downloading file. Please try again.";
    downloadError.classList.remove("hidden");
  }
});
