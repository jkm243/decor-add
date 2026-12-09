const translations = {
    EN: {
        title: "Christmas & New Year wishes",
        subTitle: "Add a festive frame to your photo or video.",
        upload: "Choose a photo or video",
        insTitle: "Adjust your framing",
        insList: ["Fit your media under the frame.", "Zoom and reposition your photo or video.", "Save your finished festive creation."],
        zoom: "Zoom",
        labelX: "Horizontal position (X)",
        labelY: "Vertical position (Y)",
        btnDownload: "Save my creation",
        statusLoading: "Loading your media…",
        statusReady: "Adjust the framing before saving.",
        statusGenImg: "Creating image…",
        statusDoneImg: "Image created successfully!",
        statusGenVid: "Creating video… Please wait.",
        statusDoneVid: "Video created and ready to share!",
        shareTitle: "Your creation is ready to share",
        whatsappMsg: "My Christmas and New Year wishes ✨"
    },
    FR: {
        title: "Vos vœux de Noël et du Nouvel An",
        subTitle: "Ajoutez un cadre festif à votre photo ou vidéo.",
        upload: "Choisir une photo ou vidéo",
        insTitle: "Ajustez votre cadrage",
        insList: ["Ajustez votre média sous le cadre.", "Zoomez et déplacez votre photo ou vidéo.", "Sauvegardez votre création festive."],
        zoom: "Zoom",
        labelX: "Position horizontale (X)",
        labelY: "Position verticale (Y)",
        btnDownload: "Sauvegarder ma création",
        statusLoading: "Chargement de votre média…",
        statusReady: "Ajustez le cadrage avant de sauvegarder.",
        statusGenImg: "Création de l’image…",
        statusDoneImg: "Image créée avec succès !",
        statusGenVid: "Création de la vidéo… Veuillez patienter.",
        statusDoneVid: "Vidéo créée et prête à partager !",
        shareTitle: "Votre création est prête à être partagée",
        whatsappMsg: "Mes vœux de Noël et du Nouvel An ✨"
    }
};

let currentLang = 'FR';
const mediaInput = document.getElementById('mediaInput');
const previewBox = document.getElementById('previewBox');
const controlsBox = document.getElementById('controlsBox');
const canvas = document.getElementById('canvasRender');
const ctx = canvas.getContext('2d');
const downloadBtn = document.getElementById('downloadBtn');
const statusText = document.getElementById('status');
const zoomRange = document.getElementById('zoomRange');
const posXRange = document.getElementById('posXRange');
const posYRange = document.getElementById('posYRange');
const zoomLabel = document.getElementById('zoomLabel');
const shareBox = document.getElementById('shareBox');

let userVideo = document.createElement('video');
let userImage = new Image();
let overlayImage = new Image();

userVideo.crossOrigin = "anonymous";
userImage.crossOrigin = "anonymous";
overlayImage.crossOrigin = "anonymous";
const editorRoot = document.getElementById('media-editor');
overlayImage.src = editorRoot?.dataset.overlayUrl || '/frames/winter-wishes.svg';

let currentMediaType = null, mediaLoaded = false, isProcessing = false;

function switchLang(lang) {
    currentLang = lang;
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.remove('active');
        if(btn.innerText === lang) btn.classList.add('active');
    });
    document.getElementById('mainTitle').innerText = translations[lang].title;
    document.getElementById('subTitle').innerText = translations[lang].subTitle;
    document.getElementById('uploadText').innerText = translations[lang].upload;
    document.getElementById('insTitle').innerText = translations[lang].insTitle;
    document.getElementById('labelX').innerText = translations[lang].labelX;
    document.getElementById('labelY').innerText = translations[lang].labelY;
    document.getElementById('shareTitle').innerText = translations[lang].shareTitle;
    downloadBtn.innerText = translations[lang].btnDownload;

    const listContainer = document.getElementById('insList');
    listContainer.innerHTML = '';
    translations[lang].insList.forEach(text => {
        const li = document.createElement('li');
        li.innerText = text;
        listContainer.appendChild(li);
    });
    zoomLabel.innerText = `${translations[lang].zoom}: ${zoomRange.value}%`;
    if(mediaLoaded && !isProcessing) statusText.innerText = translations[lang].statusReady;
}

switchLang('FR');

[zoomRange, posXRange, posYRange].forEach(input => {
    input.addEventListener('input', () => {
        if (input === zoomRange) zoomLabel.innerText = `${translations[currentLang].zoom}: ${zoomRange.value}%`;
        if (currentMediaType === 'image' && mediaLoaded) drawFrame();
    });
});

mediaInput.addEventListener('change', function(e) {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0]; 
    
    mediaLoaded = false;
    shareBox.style.display = 'none'; 
    statusText.innerText = translations[currentLang].statusLoading;
    const fileURL = URL.createObjectURL(file);

    if (file.type.startsWith('video/')) {
        currentMediaType = 'video';
        userVideo.src = fileURL;
        userVideo.muted = true; userVideo.playsInline = true; userVideo.loop = true;
        userVideo.onloadeddata = function() { initCanvas(); userVideo.play(); drawVideoLoop(); };
    } else if (file.type.startsWith('image/')) {
        currentMediaType = 'image';
        userImage.src = fileURL;
        userImage.onload = function() { initCanvas(); drawFrame(); };
    }
});

function initCanvas() {
    canvas.width = 720; canvas.height = 1280;
    previewBox.style.display = 'block'; controlsBox.style.display = 'block'; downloadBtn.style.display = 'block';
    statusText.innerText = translations[currentLang].statusReady;
    mediaLoaded = true; zoomRange.value = 100; zoomLabel.innerText = `${translations[currentLang].zoom}: 100%`;
    posXRange.value = 0; posYRange.value = 0;
}

function drawVideoLoop() {
    if (currentMediaType === 'video' && !userVideo.paused && !userVideo.ended) {
        drawFrame(); requestAnimationFrame(drawVideoLoop);
    }
}

function drawFrame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let sW = currentMediaType === 'video' ? userVideo.videoWidth : userImage.width;
    let sH = currentMediaType === 'video' ? userVideo.videoHeight : userImage.height;
    if (!sW || !sH) return;
    
    let baseScale = Math.max(canvas.width / sW, canvas.height / sH);
    let userZoom = zoomRange.value / 100;
    let fW = sW * baseScale * userZoom;
    let fH = sH * baseScale * userZoom;
    let x = (canvas.width - fW) / 2 + parseInt(posXRange.value);
    let y = (canvas.height - fH) / 2 + parseInt(posYRange.value);

    if (currentMediaType === 'video') ctx.drawImage(userVideo, x, y, fW, fH);
    else ctx.drawImage(userImage, x, y, fW, fH);
    ctx.drawImage(overlayImage, 0, 0, canvas.width, canvas.height);
}

downloadBtn.addEventListener('click', async function() {
    const activeEditor = document.getElementById('media-editor');
    if (activeEditor && activeEditor.dataset.requireLead === 'true' && !window.decorAddLeadRegistered) {
        window.dispatchEvent(new CustomEvent('decoradd:lead-required'));
        return;
    }

    if (isProcessing) return;
    if (currentMediaType === 'image') {
        statusText.innerText = translations[currentLang].statusGenImg;
        const a = document.createElement('a'); a.href = canvas.toDataURL('image/jpeg', 0.95);
        a.download = 'promo.jpg'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
        statusText.innerText = translations[currentLang].statusDoneImg;
        shareBox.style.display = 'block'; 
    } else if (currentMediaType === 'video') {
        isProcessing = true; downloadBtn.disabled = true;
        statusText.innerText = translations[currentLang].statusGenVid;
        
        userVideo.loop = false; userVideo.currentTime = 0; userVideo.muted = false;
        userVideo.ontimeupdate = function() { drawFrame(); };

        const stream = canvas.captureStream(30); 
        let srcStream = userVideo.captureStream ? userVideo.captureStream() : userVideo.mozCaptureStream();
        
        if (srcStream) {
            const audioTracks = srcStream.getAudioTracks();
            if (audioTracks.length > 0) {
                stream.addTrack(audioTracks[0]); 
            }
        }

        let chunks = [];
        let options = { mimeType: 'video/mp4;codecs=avc1.42E01F,mp4a.40.2' };
        
        if (!MediaRecorder.isTypeSupported(options.mimeType)) options = { mimeType: 'video/mp4;codecs=h264' };
        if (!MediaRecorder.isTypeSupported(options.mimeType)) options = { mimeType: 'video/mp4' };
        if (!MediaRecorder.isTypeSupported(options.mimeType)) options = { mimeType: 'video/webm;codecs=h264' };
        if (!MediaRecorder.isTypeSupported(options.mimeType)) options = { mimeType: 'video/webm' };

        const mr = new MediaRecorder(stream, options);
        mr.ondataavailable = function(e) { if (e.data.size > 0) chunks.push(e.data); };
        
        mr.onstop = function() {
            userVideo.ontimeupdate = null; 
            
            const blobData = new Blob(chunks, { type: mr.mimeType });
            const a = document.createElement('a'); 
            a.href = URL.createObjectURL(blobData);
            a.download = `wishes.${mr.mimeType.includes('mp4') ? 'mp4' : 'webm'}`;
            document.body.appendChild(a); a.click(); document.body.removeChild(a);
            
            statusText.innerText = translations[currentLang].statusDoneVid;
            downloadBtn.disabled = false; isProcessing = false;
            userVideo.muted = true; userVideo.loop = true; userVideo.play(); drawVideoLoop();
            
            shareBox.style.display = 'block'; 
        };
        
        mr.start();
        userVideo.play();
        userVideo.onended = function() { mr.stop(); };
    }
});

function shareWhatsApp() {
    const text = encodeURIComponent(translations[currentLang].whatsappMsg);
    const url = `https://api.whatsapp.com/send?text=${text}`;
    window.open(url, '_blank');
}

function shareInstagram() { 
    if (currentLang === 'FR') {
        alert("Votre vidéo est enregistrée. Ouvrez Instagram pour la publier en story ou en reel ✨");
    } else {
        alert("Video saved to your gallery! Open Instagram and select it to publish as a Story or Reel ✨");
    }
    window.open('https://www.instagram.com/', '_blank');
}