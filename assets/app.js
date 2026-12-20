function renderCoverBanner() {
  const banner = document.getElementById("backupBanner");
  banner.className = "cover-box";
  banner.classList.remove("hidden");
  banner.innerHTML = `
    ${state.meta.coverPhoto
      ? `<img src="${state.meta.coverPhoto}" alt="カバー写真" id="coverImgTap">`
      : `<div class="cover-placeholder">⛺ お気に入りのキャンプ写真をカバーに設定できます</div>`}
    <div class="cover-actions">
      <label class="cover-edit-btn">📷 変更<input type="file" id="coverPhotoInput" accept="image/*" hidden></label>
      ${state.meta.coverPhoto ? `<button type="button" class="cover-del-btn" id="coverDelBtn">🗑 削除</button>` : ""}
    </div>
  `;
  const img = document.getElementById("coverImgTap");
  if (img) img.onclick = () => openLightbox(state.meta.coverPhoto);
  document.getElementById("coverPhotoInput").onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    state.meta.coverPhoto = await compressImage(file, 1280, 0.78);
    await putItem("meta", { id: "settings", ...state.meta });
    renderCoverBanner();
  };
  const delBtn = document.getElementById("coverDelBtn");
  if (delBtn) {
    delBtn.onclick = async () => {
      state.meta.coverPhoto = "";
      await putItem("meta", { id: "settings", ...state.meta });
      renderCoverBanner();
    };
  }
}
