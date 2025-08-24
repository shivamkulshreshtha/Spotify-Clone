let songsList = [];
let songNames = [];
let currentSong = new Audio();
let currFolder;
let songs;

async function getSongs(folder) {
  // Get all the songs from API
  let songsApi = await fetch(`http://127.0.0.1:5500/${folder}`);
  return songsApi.text();
}

function secondsToMinutesSeconds(seconds) {
  if (isNaN(seconds) || seconds < 0) {
    return "00:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  const formattedMinutes = String(minutes).padStart(2, "0");
  const formattedSeconds = String(remainingSeconds).padStart(2, "0");

  return `${formattedMinutes}:${formattedSeconds}`;
}

const playMusic = (songSelected) => {
  currentSong.src =
    songsList[
      songsList
        .map((elem) => elem.replaceAll("%20", ""))
        .findIndex((elem) => elem.includes(songSelected.replaceAll(" ", "")))
    ];
  document.querySelector(".playbar").style.display = "block";
  currentSong.play();
  document.querySelector(".song-info").innerHTML = songSelected;
  document.querySelector(".song-time").innerHTML = "00:00 / 00:00";
};

const playNext = () => {
  let currentSongIndex = songsList.findIndex(
    (elem) => elem === currentSong.src
  );
  songSelected =
    songNames[
      currentSongIndex + 1 >= songNames.length
        ? (currentSongIndex + 1) % songNames.length
        : currentSongIndex + 1
    ];
  playMusic(songSelected);
};

const playPrev = () => {
  let currentSongIndex = songsList.findIndex(
    (elem) => elem === currentSong.src
  );
  songSelected =
    songNames[
      currentSongIndex - 1 >= 0
        ? currentSongIndex - 1
        : currentSongIndex - 1 + songsList.length
    ];
  playMusic(songSelected);
};

async function playSong(folder) {
  let div = document.createElement("div");
  //songs = await getSongs("songs/Bright Mood");
  div.innerHTML = songs;
  let anchorTags = div.getElementsByTagName("a");

  // Get all the songs name
  for (const a of anchorTags) {
    if (a.href.endsWith(".mp3")) {
      songsList.push(a.href);
      let songName = a.querySelector(".name");
      songNames.push(
        songName.innerHTML.slice(0, songName.innerHTML.indexOf(".mp3"))
      );
    }
  }
  // Show all the songs in library
  let songsUl = document
    .querySelector(".song-list")
    .getElementsByTagName("ul")[0];
  for (const song of songNames) {
    songsUl.innerHTML =
      songsUl.innerHTML +
      `<li><img class="filter" width="34" src="images/music.svg" alt="">
                            <div class="info">
                                <div>${song}</div>
                                <div>${folder}</div>
                            </div>
                            <div class="playnow">
                                <img class="filter" src="images/play.svg" alt="">
                            </div> </li>`;
  }
  //Attach event listener to each song
  Array.from(
    document.querySelector(".song-list").getElementsByTagName("li")
  ).forEach((elem) => {
    elem.addEventListener("click", (e) => {
      playMusic(elem.querySelector(".info").firstElementChild.innerHTML);
    });
  });
}

//Attach event listener to pause and play song
document.querySelector(".pause-song").addEventListener("click", () => {
  currentSong.pause();
  document.querySelector(".play-song").style.display = "block";
  document.querySelector(".pause-song").style.display = "none";
});

document.querySelector(".play-song").addEventListener("click", () => {
  currentSong.play();
  document.querySelector(".play-song").style.display = "none";
  document.querySelector(".pause-song").style.display = "block";
});

//Attach event listener to previous and next button
document.querySelector(".prev-song").addEventListener("click", () => {
  playPrev();
});

document.querySelector(".next-song").addEventListener("click", () => {
  playNext();
});

//Listen for time update event
currentSong.addEventListener("timeupdate", () => {
  document.querySelector(".song-time").innerHTML = `${secondsToMinutesSeconds(
    currentSong.currentTime
  )} / ${secondsToMinutesSeconds(currentSong.duration)}`;
  document.querySelector(".circle").style.left =
    (currentSong.currentTime / currentSong.duration) * 100 + "%";
});

//Add event listener for Seekbar
document.querySelector(".seekbar").addEventListener("click", (e) => {
  const percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
  document.querySelector(".circle").style.left = percent + "%";
  currentSong.currentTime = (percent * currentSong.duration) / 100;
});

//Add event listener to play next song when one ends
currentSong.addEventListener("ended", () => {
  playNext();
});

//Add event listener for hamburger open
document.querySelector(".hamburger").addEventListener("click", () => {
  document.querySelector(".left").style.left = 0;
});

//Add event listener for hamburger close
document.querySelector(".close").addEventListener("click", () => {
  document.querySelector(".left").style.left = "-120%";
});

//Add event listener for volume
document
  .querySelector(".range")
  .getElementsByTagName("input")[0]
  .addEventListener("change", (e) => {
    currentSong.volume = parseInt(e.target.value) / 100;
  });

//Load the playlist whenever card is clicked
async function displayAlbums() {
  let songsFolder = await fetch(`http://127.0.0.1:5500/songs`);
  let response = await songsFolder.text();
  let div = document.createElement("div");
  let cardContainer = document.querySelector(".card-container");
  div.innerHTML = response;
  let anchors = div.getElementsByTagName("a");
  Array.from(anchors).forEach(async (e) => {
    if (e.href.includes("/songs/")) {
      let folderName = e.href
        .replaceAll("%20", " ")
        .slice(
          e.href.replaceAll("%20", " ").lastIndexOf("/") + 1,
          e.href.replaceAll("%20", " ").length
        );

      let info = await fetch(
        `http://127.0.0.1:5500/songs/${folderName}/info.json`
      );
      let infoResponse = await info.json();
      cardContainer.innerHTML =
        cardContainer.innerHTML +
        ` <div data-folder="${folderName}" class="card">
            <div class="play">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 20V4L19 12L5 20Z" stroke="#141B34" fill="#000" stroke-width="1.5"
                        stroke-linejoin="round" />
                </svg>
            </div>

            <img src="/songs/${folderName}/cover.jpg" alt="">
            <h2>${infoResponse.title}</h2>
            <p>${infoResponse.description}</p>
            </div>`;
    }
  });
}

document
  .querySelector(".card-container")
  .addEventListener("click", async function (item) {
    const target = item.target.closest(".card");

    if (target) {
      // Do something with `target`.
      console.log("Fetching Songs");
      songs = await getSongs(
        `songs/${item.target.parentElement.dataset.folder}`
      );
      songNames = [];
      document
        .querySelector(".song-list")
        .getElementsByTagName("ul")[0].innerHTML = "";
      playSong(item.target.parentElement.dataset.folder);
    }
  });
// console.log("Fetching Songs");
// songs = await getSongs(`songs/${item.currentTarget.dataset.folder}`);
// songNames = [];
// document
//   .querySelector(".song-list")
//   .getElementsByTagName("ul")[0].innerHTML = "";
// playSong();

async function main() {
  await displayAlbums();
}

main();


export default Navabar;


