let allAlbums = []; 


document.addEventListener("DOMContentLoaded", () => {

    fetch('library.json')
        .then(response => response.json())
        .then(data => {
            allAlbums = data;
            renderAlbums(allAlbums);
        })
        .catch(err => console.error("Error loading JSON:", err));
        

    window.addEventListener('scroll', () => {
        const btn = document.getElementById('scrollTopBtn');
        if (window.scrollY > 300) btn.style.display = 'block';
        else btn.style.display = 'none';
    });

    document.getElementById('scrollTopBtn').onclick = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
});


function renderAlbums(albums) {
    const grid = document.getElementById("albumGrid");
    grid.innerHTML = ""; 

    albums.forEach(album => {
   
      
        const col = document.createElement("div");
        col.className = "col-xl-2 col-md-4 col-sm-6 col-12";

    
        col.innerHTML = `
            <div class="card h-100">
                <img src="assets/img/${album.thumbnail}" class="card-img-top" alt="${album.album}" onerror="this.src='https://placehold.co/300'">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title fw-bold">${album.artist}</h5>
                    <p class="card-text text-muted">${album.album}</p>
                </div>
                <div class="card-footer text-center">
                    <button class="btn btn-primary w-100 view-btn">View Tracklist</button>
                </div>
            </div>
        `;

        const btn = col.querySelector(".view-btn");
        btn.addEventListener("click", () => openModal(album));

        grid.appendChild(col);
    });
}


function openModal(album) {
    const modalTitle = document.getElementById("modalTitle");
    const tracklistEl = document.getElementById("modalTracklist");
    const statsEl = document.getElementById("albumStats");
    const playBtn = document.getElementById("playAllBtn");


    modalTitle.textContent = `${album.artist} - ${album.album}`;

    if (album.tracks.length > 0) {
        playBtn.href = album.tracks[0].url;
        playBtn.classList.remove('disabled');
    } else {
        playBtn.classList.add('disabled');
    }

    let totalSeconds = 0;
    let minSeconds = Infinity;
    let maxSeconds = 0;
    let shortestTrack = "";
    let longestTrack = "";

    
    tracklistEl.innerHTML = "";

    album.tracks.forEach((track, index) => {
    
        const parts = track.length.split(":");
        const seconds = parseInt(parts[0]) * 60 + parseInt(parts[1]);
        
        totalSeconds += seconds;
  
        if (seconds < minSeconds) { minSeconds = seconds; shortestTrack = track.title; }
        if (seconds > maxSeconds) { maxSeconds = seconds; longestTrack = track.title; }

        const li = document.createElement("li");
        li.className = "list-group-item d-flex justify-content-between align-items-center";
        li.innerHTML = `
            <span>
                <span class="badge bg-secondary me-2">${index + 1}</span>
                <a href="${track.url}" target="_blank" class="spotify-link">${track.title}</a>
            </span>
            <span class="badge bg-light text-dark border">${track.length}</span>
        `;
        tracklistEl.appendChild(li);
    });


    const totalDuration = formatTime(totalSeconds);
    const avgSeconds = Math.round(totalSeconds / album.tracks.length);
    const avgDuration = formatTime(avgSeconds);

    statsEl.innerHTML = `
        <div class="row text-center">
            <div class="col-6 col-md-3 border-end"><strong>Tracks:</strong> ${album.tracks.length}</div>
            <div class="col-6 col-md-3 border-end"><strong>Duration:</strong> ${totalDuration}</div>
            <div class="col-6 col-md-3 border-end"><strong>Longest:</strong> <br><small>${longestTrack}</small></div>
            <div class="col-6 col-md-3"><strong>Shortest:</strong> <br><small>${shortestTrack}</small></div>
        </div>
    `;


    const myModal = new bootstrap.Modal(document.getElementById('tracklistModal'));
    myModal.show();
}


function formatTime(totalSeconds) {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
}


document.getElementById("searchInput").addEventListener("keyup", (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = allAlbums.filter(album => 
        album.artist.toLowerCase().includes(term) || 
        album.album.toLowerCase().includes(term)
    );
    renderAlbums(filtered);
});


function sortAlbums(criteria) {
    let sorted = [...allAlbums]; 
    if (criteria === 'artist') {
        sorted.sort((a, b) => a.artist.localeCompare(b.artist));
    } else if (criteria === 'album') {
        sorted.sort((a, b) => a.album.localeCompare(b.album));
    } else if (criteria === 'tracks') {
        sorted.sort((a, b) => a.tracks.length - b.tracks.length);
    }
    renderAlbums(sorted);
}