"use client";

declare global {
  interface Window {
    switchLang: (lang: "RU" | "EN") => void;
    shareWhatsApp: () => void;
    shareInstagram: () => void;
  }
}

export default function HomePage() {
  return (
    <main className="container min-h-screen">
      <div className="lang-switch">
        <button
          className="lang-btn active"
          onClick={() => window.switchLang("RU")}
          type="button"
        >
          RU
        </button>
        <button
          className="lang-btn"
          onClick={() => window.switchLang("EN")}
          type="button"
        >
          EN
        </button>
      </div>

      <h1 id="mainTitle">Промо Afro-Latino Carnaval</h1>
      <p id="subTitle">
        Добавьте рамку мероприятия на ваше фото или видео за пару секунд!
      </p>

      <label className="upload-btn">
        <span id="uploadText">Выбрать файл (Видео или Фото)</span>
        <input type="file" id="mediaInput" accept="video/*,image/*" />
      </label>

      <div id="status" className="status" />

      <div className="preview-box" id="previewBox">
        <canvas id="canvasRender" />
      </div>

      <div className="controls" id="controlsBox">
        <h3 className="instructions-title" id="insTitle">
          ⚙️ Инструкция:
        </h3>
        <ul className="instructions-list" id="insList" />

        <div className="control-group">
          <label id="zoomLabel">Масштаб: 100%</label>
          <input type="range" id="zoomRange" min="10" max="300" defaultValue="100" />
        </div>
        <div className="control-group">
          <label id="labelX">Смещение X</label>
          <input type="range" id="posXRange" min="-500" max="500" defaultValue="0" />
        </div>
        <div className="control-group">
          <label id="labelY">Смещение Y</label>
          <input type="range" id="posYRange" min="-500" max="500" defaultValue="0" />
        </div>
      </div>

      <button id="downloadBtn" className="btn-download" type="button">
        Скачать готовый файл
      </button>

      <div className="share-box" id="shareBox">
        <div className="share-title" id="shareTitle">
          📢 Поделиться в соцсетях:
        </div>
        <div className="share-buttons">
          <button
            className="share-btn btn-whatsapp"
            id="whatsappBtn"
            onClick={() => window.shareWhatsApp()}
            type="button"
          >
            WhatsApp
          </button>
          <button
            className="share-btn btn-instagram"
            id="instagramBtn"
            onClick={() => window.shareInstagram()}
            type="button"
          >
            Instagram
          </button>
        </div>
      </div>
    </main>
  );
}
