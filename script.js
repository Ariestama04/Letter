/**
 * Project Chantica - JavaScript Interaksi & Pemutar Musik
 * Berisi logika untuk kelopak bunga berguguran (Canvas), pemutar musik playlist,
 * efek mengetik otomatis, dan transisi antar halaman.
 */

document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // 1. ANIMASI KELOPAK BUNGA JATUH (CANVAS)
  // ==========================================
  const canvas = document.getElementById("petal-canvas");
  const ctx = canvas.getContext("2d");

  // Atur ukuran canvas sesuai viewport
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  // Array untuk menyimpan kelopak bunga
  const petals = [];
  const maxPetals = 40; // Jumlah kelopak bunga di layar

  // Representasi objek kelopak bunga
  class Petal {
    constructor() {
      this.reset();
      this.y = Math.random() * canvas.height; // Posisi awal acak saat load pertama
    }

    reset() {
      this.x = Math.random() * canvas.width;
      this.y = -20; // Mulai dari atas layar
      this.size = Math.random() * 8 + 8; // Ukuran kelopak
      this.speedY = Math.random() * 1 + 1.2; // Kecepatan jatuh
      this.speedX = Math.random() * 1 - 0.5; // Kecepatan goyangan horizontal
      this.opacity = Math.random() * 0.4 + 0.5; // Transparansi kelopak
      this.rotation = Math.random() * 360; // Sudut putaran awal
      this.rotationSpeed = Math.random() * 1.5 - 0.75; // Kecepatan berputar
      this.swayWidth = Math.random() * 15 + 10; // Lebar goyangan angin
      this.swaySpeed = Math.random() * 0.02 + 0.01; // Kecepatan goyangan angin
      this.swayAngle = Math.random() * Math.PI;
    }

    update() {
      this.y += this.speedY;
      
      // Efek goyangan horizontal (seperti tertiup angin)
      this.swayAngle += this.swaySpeed;
      this.x += this.speedX + Math.sin(this.swayAngle) * 0.3;

      // Efek rotasi kelopak
      this.rotation += this.rotationSpeed;

      // Jika kelopak sudah melewati batas bawah atau samping layar, reset kembali ke atas
      if (this.y > canvas.height + 20 || this.x < -20 || this.x > canvas.width + 20) {
        this.reset();
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate((this.rotation * Math.PI) / 180);
      
      // Gradasi warna merah muda pastel untuk kelopak bunga yang realistis
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.size);
      gradient.addColorStop(0, "rgba(252, 163, 183, " + this.opacity + ")"); // Pink cerah di tengah
      gradient.addColorStop(0.8, "rgba(255, 183, 197, " + this.opacity * 0.8 + ")"); // Pink lembut di pinggir
      gradient.addColorStop(1, "rgba(247, 209, 215, 0)"); // Memudar halus di tepian

      ctx.fillStyle = gradient;
      
      // Gambar kelopak bunga dengan kurva bezier agar melengkung alami
      ctx.beginPath();
      ctx.moveTo(0, -this.size / 2);
      // Sisi kanan kelopak
      ctx.bezierCurveTo(this.size / 2, -this.size / 2, this.size / 1.5, this.size / 2, 0, this.size);
      // Sisi kiri kelopak
      ctx.bezierCurveTo(-this.size / 1.5, this.size / 2, -this.size / 2, -this.size / 2, 0, -this.size / 2);
      
      ctx.fill();
      ctx.restore();
    }
  }

  // Inisialisasi kumpulan kelopak bunga
  for (let i = 0; i < maxPetals; i++) {
    petals.push(new Petal());
  }

  // Loop animasi kelopak
  function animatePetals() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    petals.forEach((petal) => {
      petal.update();
      petal.draw();
    });
    requestAnimationFrame(animatePetals);
  }
  animatePetals();


  // ==========================================
  // 2. LOGIKA FITUR MUSIK & PLAYLIST 3 LAGU
  // ==========================================
  
  /**
   * PENTING:
   * Di bawah ini adalah array playlist musik berisi 3 lagu.
   * Anda bisa dengan mudah mengganti link di dalam tanda kutip dengan file audio .mp3 milik Anda sendiri.
   * File bisa berupa link online (misal dari Google Drive, Dropbox, atau hosting pribadi) 
   * atau file lokal di folder proyek Anda (contoh: "music/lagu1.mp3").
   */
  const playlist = [
    "Song/Song1.mp3", // Lagu 1 (Menggunakan musik lokal Anda)
    "Song/Song2.mp3", // Lagu 2 (Menggunakan musik lokal Anda)
    "Song/Song3.mp3"  // Lagu 3 (Menggunakan musik lokal Anda)
  ];

  // Daftar judul lagu untuk ditampilkan di kontrol minimalis pojok layar
  const songTitles = [
    "Sempurna - Bagian I 🌸",
    "Shape of My Heart- Bagian II 🌸",
    "Multo- Bagian III 🌸"
  ];

  let currentTrackIndex = 0;
  let isPlaying = false;
  
  // Membuat elemen audio HTML5 secara dinamis
  const audio = new Audio();
  audio.volume = 0.5; // Atur volume bawaan ke 50% agar nyaman di telinga

  const musicTitleEl = document.getElementById("music-title");
  const playPauseIcon = document.getElementById("play-pause-icon");
  const musicControlBtn = document.getElementById("music-control-btn");

  // Memuat lagu saat ini
  function loadTrack(index) {
    audio.src = playlist[index];
    musicTitleEl.textContent = songTitles[index];
    // Pastikan audio siap diputar kembali
    audio.load();
  }

  // Memulai pemutaran musik
  function playMusic() {
    audio.play()
      .then(() => {
        isPlaying = true;
        playPauseIcon.classList.remove("fa-play");
        playPauseIcon.classList.add("fa-pause");
        musicControlBtn.classList.add("animate-pulse");
      })
      .catch((error) => {
        console.log("Autoplay dicegah oleh kebijakan browser, menunggu klik pertama pengguna.", error);
      });
  }

  // Menghentikan sementara musik
  function pauseMusic() {
    audio.pause();
    isPlaying = false;
    playPauseIcon.classList.remove("fa-pause");
    playPauseIcon.classList.add("fa-play");
    musicControlBtn.classList.remove("animate-pulse");
  }

  // Mengubah status play/pause saat tombol musik diklik
  function togglePlay() {
    if (isPlaying) {
      pauseMusic();
    } else {
      playMusic();
    }
  }

  // Berpindah ke lagu berikutnya
  function nextTrack() {
    currentTrackIndex = (currentTrackIndex + 1) % playlist.length; // Otomatis mengulang ke 0 jika lagu 3 selesai
    loadTrack(currentTrackIndex);
    if (isPlaying) {
      playMusic();
    } else {
      // Jika statusnya sedang play secara sistem, langsung mainkan lagu berikutnya
      playMusic();
    }
  }

  // Event listener saat lagu selesai, otomatis lanjut ke lagu berikutnya
  audio.addEventListener("ended", () => {
    nextTrack();
  });

  // Event listener klik tombol control musik manual
  musicControlBtn.addEventListener("click", (e) => {
    e.stopPropagation(); // Mencegah klik menyebar
    togglePlay();
  });

  // Muat lagu pertama secara default saat inisialisasi
  loadTrack(currentTrackIndex);


  // ==========================================
  // 3. EFEK TRANSISI TOMBOL "BUKA SURAT"
  // ==========================================
  const openBtn = document.getElementById("open-btn");
  const heroSection = document.getElementById("hero-section");
  const contentSection = document.getElementById("content-section");
  const musicWidget = document.getElementById("music-widget");

  openBtn.addEventListener("click", () => {
    // 1. Putar lagu pertama segera setelah ada interaksi klik
    playMusic();

    // 2. Animasi menghilang (fade-out) pada Hero Section
    heroSection.classList.add("hide-section");
    
    // 3. Setelah animasi fade-out selesai (1.2 detik), sembunyikan hero secara penuh dan tampilkan konten
    setTimeout(() => {
      heroSection.classList.add("hidden");
      
      // Memunculkan widget musik di pojok layar
      musicWidget.classList.remove("opacity-0", "pointer-events-none");
      musicWidget.classList.add("opacity-100", "pointer-events-auto");

      // Tampilkan content section dengan transisi masuk yang elegan
      contentSection.classList.remove("hidden");
      // Memicu reflow browser agar animasi transisi bekerja
      contentSection.offsetHeight;
      contentSection.classList.add("show-section");

      // 4. Mulai ketik surat otomatis setelah content section tampil
      startTyping();
    }, 1000);
  });


  // ==========================================
  // 4. EFEK MENGETIK OTOMATIS (TYPING EFFECT)
  // ==========================================
  
  const letterParagraphs = [
    "Untuk Chantica Wulandari, Partner Coach Terbaikku 🌻",
    "Halo, Can.",
    "Nggak kerasa ya, ternyata udah hampir satu bulan kita jalan bareng sebagai partner coach. Rasanya baru kemarin kita saling kenal, masih sama-sama menebak karakter satu sama lain, masih ada keraguan, masih banyak tanda tanya. Tapi sekarang, tanpa sadar, kita sampai di titik ini. Titik di mana kita bukan cuma selesai menjalankan tugas, tapi juga membawa pulang banyak cerita yang mungkin bakal susah dilupain.",
    "Akang mau bilang terima kasih. Terima kasih karena sudah berusaha belajar memahami kondisi akang, memahami anak-anak, dan tetap bertahan di tengah segala dinamika yang ada. Apalagi ini pertama kalinya kita jadi pengkader di bagian Coach. Jujur aja, nggak ada buku panduan yang bisa ngajarin cara menghadapi semua hal yang kita lalui. Kita belajar sambil jalan, sambil salah, sambil bingung, sambil ketawa, dan kadang sambil mikir, \"Ini bener nggak sih yang kita lakuin?\"",
    "Banyak orang bilang tugas mentor atau coach selesai ketika pengkaderan selesai. Tapi entah kenapa, akang nggak pernah sepenuhnya setuju sama itu. Karena menurut akang, hubungan yang terbangun selama proses ini nggak berhenti di acara penutupan atau setelah sertifikat dibagikan.",
    "Bahkan setelah mereka lulus nanti, mungkin setelah kita juga nggak lagi jadi mahasiswa, mereka tetap akan mengenang kita sebagai coach mereka. Mungkin nggak setiap hari, mungkin nggak setiap bulan. Tapi di suatu waktu, ketika mereka melihat foto-foto lama atau mengingat masa PLKM, nama kita akan ikut muncul di ingatan mereka.",
    "Dan kalau boleh jujur, menurut akang... kita berhasil.",
    "Lucunya, keberhasilan ini nggak bisa diukur. Nggak ada angka, nggak ada sertifikat khusus, nggak ada piala yang bisa dikasih ke kita.",
    "Tapi coba lihat mereka.",
    "Mereka masih kumpul.",
    "Mereka masih saling menyapa.",
    "Mereka masih bisa bercanda tanpa canggung.",
    "Mereka tetap aktif bahkan setelah PLKM selesai.",
    "Mereka bisa duduk bareng tanpa memandang siapa yang jadi pimpinan, siapa yang jadi captain, siapa yang jadi danton, dan siapa yang tidak.",
    "Yang paling penting, mereka merasa aman bersama kita.",
    "Mereka cerita banyak hal. Tentang kuliah, keluarga, keresahan, bahkan hal-hal yang mungkin nggak semua orang mereka ceritain.",
    "Dan buat akang, itu jauh lebih berharga daripada jabatan apa pun.",
    "Karena pada akhirnya, menjadi coach bukan soal membuat mereka hebat di atas panggung. Tapi membuat mereka nyaman menjadi diri sendiri ketika turun dari panggung.",
    "Jadi...",
    "We did it, Can.",
    "Selamat yaa.",
    "Terima kasih sudah menjadi partner yang luar biasa selama perjalanan ini. 🌻",
    "————————————————————————",
    "Nah, ngomong-ngomong soal hadiah yang akang kasih...",
    "Mungkin Can bertanya-tanya kenapa bunganya nggak satu jenis aja. Kenapa harus banyak macam bunga dalam satu ikatan?",
    "Sebetulnya sederhana. Karena bunga-bunga itu mengingatkan akang pada coachee kita.",
    "Mereka datang dari program studi yang berbeda, latar belakang yang berbeda, sifat yang berbeda, cara berpikir yang berbeda, bahkan keyakinan yang berbeda.",
    "Kalau dipisahkan, mungkin mereka hanya bunga-bunga biasa. Tapi ketika disatukan, mereka jadi satu rangkaian yang indah. Persis seperti X-PLOSION.",
    "Nggak harus sama untuk bisa bersama. Nggak harus seragam untuk bisa tumbuh berdampingan.",
    "Makanya akang berharap Can bisa merawat bunga itu seperti Can merawat coachee kita. Anggap aja mereka sedang berkumpul di dalam satu vas, masih perlu perhatian, masih perlu menjaga, dan masih perlu menemani untuk bertumbuh.",
    "Perawatannya sebenarnya sederhana. Cukup rutin mengganti airnya dan sesekali menyemprot bunganya kalau ada spray khusus bunga. Kelihatannya sepele ya? Tapi lucunya, hubungan manusia juga begitu.",
    "Bukan tentang melakukan hal besar setiap hari. Kadang cukup hadir. Cukup menyapa. Cukup memastikan mereka tahu kalau ada seseorang yang masih peduli. Dan itu sudah lebih dari cukup.",
    "————————————————————————",
    "Fun fact sedikit...",
    "Awalnya akang kepikiran mau ngasih ikan. Tapi setelah dipikir-pikir, kayaknya terlalu berisiko. Bayangin kalau ikannya stres, terus mogok makan, terus tiba-tiba berenang sambil menatap kosong ke masa depan. Belum lagi biaya perawatannya. Nanti bukannya jadi hadiah, malah jadi anak kos tambahan. Jadi akhirnya akang memilih bunga. Lebih aman, lebih cantik, dan semoga lebih disukai juga sama Can. Wkwkwk.",
    "————————————————————————",
    "Oh iya, ada satu hal lagi yang sebenarnya paling ingin akang sampaikan.",
    "Akang nitip anak-anak ke Can ya.",
    "Bukan karena akang nggak peduli lagi. Justru karena akang peduli. Cuma keadaan sekarang membuat akang nggak bisa sesering dulu berada di Purwakarta.",
    "Alhamdulillah penelitian akang tinggal menunggu jurnal saja, jadi sudah nggak ada kepentingan akademik yang mengharuskan sering ke kampus. Orang tua juga menyuruh akang untuk pulang-pergi saja. Ditambah masih ada tanggung jawab mengajar di Ruangguru bareng Nabil.",
    "Jadi kalau nanti akang jarang terlihat, bukan berarti menghilang. Hanya saja jaraknya yang bertambah.",
    "Karena kadang, ada fase di hidup ketika kita harus melanjutkan perjalanan ke arah yang berbeda, meskipun hati kita masih ingin duduk sebentar lebih lama bersama orang-orang yang kita sayangi.",
    "Maka dari itu, akang nitip mereka ke Can. Temani mereka. Dukung mereka. Rayakan pencapaian mereka sekecil apa pun. Dengarkan cerita mereka ketika mereka sedang bingung. Dan ingatkan mereka bahwa mereka punya rumah untuk pulang, yaitu satu sama lain.",
    "Tapi jangan jadikan itu beban ya. Karena sejujurnya, tanpa disuruh pun, akang tahu Can sudah melakukan semua itu selama ini. Can mungkin nggak sadar, tapi banyak hal baik yang sudah Can lakukan untuk mereka. Dan akang percaya, mereka juga merasakannya.",
    "————————————————————————",
    "Terakhir...",
    "Akang mau bilang sesuatu yang sangat penting. Sangat penting. Penting banget. Lebih penting dari teori kepemimpinan. Lebih penting dari evaluasi pengkaderan. Lebih penting dari rapat sampai tengah malam. Yaitu...",
    "TERNYATA CAN WAKTU KECIL KAYAK BULE BANGET YA. 😭😂",
    "Serius. Akang sampai mikir, \"Ini Chantica apa anak hasil casting iklan susu luar negeri?\" Pokoknya silakan lihat foto-fotonya sendiri deh. Biar nggak dikira fitnah. Wkwkwkwk.",
    "————————————————————————",
    "Sekali lagi, terima kasih ya, Can. Untuk semua waktu, tenaga, kesabaran, tawa, dan cerita yang sudah dibagikan selama perjalanan ini.",
    "Kalau suatu hari nanti anak-anak kita sudah menemukan jalannya masing-masing, mungkin mereka nggak akan ingat setiap kata yang pernah kita ucapkan. Tapi akang yakin mereka akan selalu ingat bagaimana kita membuat mereka merasa diterima.",
    "Dan menurut akang, itu adalah keberhasilan terbesar seorang coach. 🌻✨"
  ];

  const letterContainer = document.getElementById("typed-letter-content");
  let paragraphIndex = 0;
  let charIndex = 0;
  const typingSpeed = 30; // Kecepatan mengetik per karakter (dalam milidetik)

  function startTyping() {
    letterContainer.textContent = ""; // Kosongkan kontainer
    letterContainer.classList.add("typing-cursor"); // Tambahkan kursor berkedip
    typeNextCharacter();
  }

  function typeNextCharacter() {
    // Cek jika semua paragraf sudah selesai diketik
    if (paragraphIndex >= letterParagraphs.length) {
      letterContainer.classList.remove("typing-cursor"); // Hapus kursor berkedip saat selesai
      return;
    }

    const currentParagraph = letterParagraphs[paragraphIndex];

    // Jika sedang di awal paragraf baru, buat elemen paragraph <p> baru
    if (charIndex === 0) {
      const p = document.createElement("p");
      p.className = "mb-5 text-justify font-poetic text-base md:text-lg leading-relaxed text-[#5a4a42]";
      p.id = `para-${paragraphIndex}`;
      letterContainer.appendChild(p);
    }

    const activeParagraphElement = document.getElementById(`para-${paragraphIndex}`);

    // Ketik satu karakter
    activeParagraphElement.textContent += currentParagraph.charAt(charIndex);
    charIndex++;

    // Jika paragraf saat ini sudah habis diketik
    if (charIndex >= currentParagraph.length) {
      paragraphIndex++; // Pindah ke paragraf berikutnya
      charIndex = 0; // Reset index karakter
      // Berikan jeda yang lebih lama (1 detik) sebelum memulai mengetik paragraf baru
      setTimeout(typeNextCharacter, 1000);
    } else {
      // Lanjutkan mengetik karakter berikutnya
      setTimeout(typeNextCharacter, typingSpeed);
    }
  }

  // ==========================================
  // PENGATURAN ROTASI ACAK PADA FOTO POLAROID
  // ==========================================
  // Memberikan sedikit kemiringan acak yang natural pada setiap kartu polaroid
  const polaroids = document.querySelectorAll(".polaroid-card");
  polaroids.forEach((card, idx) => {
    // Bergantian miring kiri dan miring kanan agar terlihat harmonis dan organik
    const angle = idx % 2 === 0 ? Math.random() * 2 + 1.5 : -(Math.random() * 2 + 1.5);
    card.style.setProperty("--rotation", `${angle}deg`);
  });

  // ==========================================
  // 5. FITUR DYNAMIC PADLET / GRID FOTO
  // ==========================================
  
  // Daftar lengkap semua file foto kenangan di folder images
  const allImages = [
    "images/Coach 10.jpeg", "images/Coach 10(1).jpeg", "images/Coach 10(2).jpeg", "images/Coach 10(3).jpeg",
    "images/FB_IMG_1780238577596.jpg", "images/FB_IMG_1780238632861.jpg",
    "images/IMG-20260508-WA0072.jpg", "images/IMG-20260508-WA0076.jpg", "images/IMG-20260508-WA0078.jpg",
    "images/IMG-20260508-WA0086.jpg", "images/IMG-20260508-WA0088.jpg", "images/IMG-20260511-WA0080.jpg",
    "images/IMG-20260511-WA0081.jpg", "images/IMG-20260511-WA0083.jpg", "images/IMG-20260511-WA0086.jpg",
    "images/IMG-20260513-WA0069.jpg", "images/IMG-20260513-WA0070.jpg", "images/IMG-20260513-WA0071.jpg",
    "images/IMG-20260515-WA0052.jpg", "images/IMG-20260518-WA0043.jpg", "images/IMG-20260518-WA0045.jpg",
    "images/IMG-20260518-WA0047.jpg", "images/IMG-20260518-WA0049.jpg", "images/IMG-20260518-WA0052.jpg",
    "images/IMG-20260518-WA0063.jpg", "images/IMG-20260518-WA0078.jpg", "images/IMG-20260518-WA0079.jpg",
    "images/IMG-20260518-WA0080.jpg", "images/IMG-20260518-WA0082.jpg", "images/IMG-20260518-WA0084.jpg",
    "images/IMG-20260518-WA0085.jpg", "images/IMG-20260518-WA0090.jpg", "images/IMG-20260519-WA0206.jpg",
    "images/IMG-20260519-WA0209.jpg", "images/IMG-20260519-WA0211.jpg", "images/IMG-20260519-WA0213.jpg",
    "images/IMG-20260519-WA0215.jpg", "images/IMG-20260519-WA0217.jpg", "images/IMG-20260519-WA0219.jpg",
    "images/IMG-20260523-WA0051.jpg", "images/IMG-20260523-WA0071(1).jpg", "images/IMG-20260523-WA0073.jpg",
    "images/IMG-20260523-WA0075.jpg", "images/IMG-20260523-WA0077.jpg", "images/IMG-20260523-WA0079.jpg",
    "images/IMG-20260523-WA0081.jpg", "images/IMG-20260523-WA0083.jpg", "images/IMG-20260523-WA0183.jpg",
    "images/IMG-20260523-WA0186.jpg", "images/IMG-20260523-WA0188.jpg", "images/IMG-20260523-WA0190.jpg",
    "images/IMG-20260523-WA0192.jpg", "images/IMG-20260523-WA0194.jpg", "images/IMG-20260523-WA0196.jpg",
    "images/IMG-20260523-WA0198.jpg", "images/IMG-20260523-WA0200.jpg"
  ];

  const expandedGallery = document.getElementById("expanded-gallery");
  const toggleBtn = document.getElementById("toggle-gallery-btn");
  const toggleText = document.getElementById("toggle-gallery-text");
  let isGalleryLoaded = false;
  let isGalleryOpen = false;

  function loadExpandedGallery() {
    if (isGalleryLoaded) return;
    
    expandedGallery.innerHTML = "";
    
    allImages.forEach((imgSrc, idx) => {
      const card = document.createElement("div");
      card.className = "polaroid-card flex flex-col items-center bg-white p-3 rounded shadow-md border border-roseGold/10 transition-all duration-500 hover:scale-105 hover:shadow-xl";
      
      const angle = idx % 2 === 0 ? Math.random() * 3 + 1 : -(Math.random() * 3 + 1);
      card.style.setProperty("--rotation", `${angle}deg`);
      
      card.innerHTML = `
        <div class="w-full aspect-[4/3] overflow-hidden rounded bg-[#ece7df]">
          <img src="${imgSrc}" alt="Memori " class="w-full h-full object-cover" loading="lazy">
        </div>
        <div class="mt-2 text-center">
          <p class="font-poetic text-[10px] text-roseGold font-semibold">Foto Foto Kitaa</p>
        </div>
      `;
      
      expandedGallery.appendChild(card);
    });

    isGalleryLoaded = true;
  }

  toggleBtn.addEventListener("click", () => {
    if (!isGalleryOpen) {
      loadExpandedGallery();
      expandedGallery.classList.remove("hidden");
      
      expandedGallery.offsetHeight; // force reflow
      
      expandedGallery.classList.remove("opacity-0", "translate-y-8");
      expandedGallery.classList.add("opacity-100", "translate-y-0");
      
      toggleText.textContent = "Sembunyikan Foto Foto Kita ❌";
      isGalleryOpen = true;

      setTimeout(() => {
        expandedGallery.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 100);
    } else {
      expandedGallery.classList.remove("opacity-100", "translate-y-0");
      expandedGallery.classList.add("opacity-0", "translate-y-8");
      
      toggleText.textContent = "Lihat Semua Foto Foto Kita 📂";
      isGalleryOpen = false;
      
      setTimeout(() => {
        expandedGallery.classList.add("hidden");
      }, 500);
    }
  });
});
