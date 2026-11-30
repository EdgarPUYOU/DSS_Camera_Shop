(function () {
  const messages = {
    en: {
      appTitle: "Focus — Find your camera", appDescription: "Find the camera that fits your priorities with AHP and TOPSIS.",
      languageLabel: "Language", languageAria: "Choose language", mainNavigation: "Main navigation", homeAria: "Focus, home", profilesAria: "Quick profiles",
      methodGroupAria: "Choose ranking method", navFinder: "Find my camera", navCatalog: "Catalog", expertMode: "Expert mode",
      eyebrow: "THE RIGHT CHOICE, WITHOUT GUESSWORK", heroTitle: "Your next camera.", heroTitleAccent: "A choice, in focus.",
      heroDescription: "Tell us what matters to you. We’ll compare the cameras and find the one that fits.",
      heroNoteTitle: "A recommendation made for you", heroNoteText: "Not everyone else.", heroCta: "Find your match",
      heroImageLabel: "MADE FOR THE MOMENT", inspirationKicker: "START WITH THE WAY YOU SEE THE WORLD",
      inspirationTitle: "Every story starts somewhere.", storyTravelKicker: "GO A LITTLE FURTHER",
      storyTravelTitle: "For the open road", storyVideoKicker: "BEHIND THE LENS",
      storyVideoTitle: "For the stories you tell", storyPhotoKicker: "NOTICE EVERY DETAIL",
      storyPhotoTitle: "For the finer things", cameraImageLabel: "ILLUSTRATIVE IMAGE",
      finderAria: "Set your priorities", priorities: "YOUR PRIORITIES", prioritiesTitle: "What matters most to you?",
      scaleLow: "Less important", scaleHigh: "Very important", quickProfiles: "OR CHOOSE A QUICK PROFILE",
      profileTravel: "Travel & vlog", profileVideo: "Video creator", profileResolution: "High resolution", profileBudget: "Tight budget",
      tagWildlife: "Wildlife", tagMicroFourThirds: "Micro Four Thirds",
      criterionPrice: "Body price", criterionWeight: "Weight with battery", criterionResolution: "Sensor resolution",
      criterionBattery: "CIPA battery life", criterionVideo: "Video capabilities", criterionHandling: "Autofocus & handling",
      unitShots: "shots", tagFullFrame: "Full Frame", tagPhoto: "Photo", tagBeginner: "Beginner", tagVideo: "Video",
      tagTravel: "Travel", tagVersatile: "Versatile", tagHybrid: "Hybrid", tagApsc: "APS-C",
      cameraDescSonyA7: "A versatile full-frame hybrid for both photo and video.",
      cameraDescNikonZ6: "A responsive hybrid built to follow action and create video.",
      cameraDescFujiXT5: "Compact and detailed, with a high-resolution sensor and retro design.",
      cameraDescCanonR50: "Lightweight, approachable, and easy to learn with.",
      cameraDescCanonR6: "Impressive autofocus and excellent all-round photo performance.",
      cameraDescSonyFX30: "A compact cinema camera with creator-focused video tools.",
      cameraDescFujiXS20: "A travel-friendly camera with stabilization and long battery life.",
      cameraDescPanasonicS5: "Effective stabilization and advanced video tools in a robust body.",
      cameraDescNikonZ50: "An approachable APS-C hybrid with next-generation autofocus.",
      cameraDescSonya6700: "Small and powerful, pairing intelligent autofocus with 4K video.",
      privateNote: "Your preferences stay private on this device.", calculate: "Calculate my recommendation",
      methodLabel: "OUR APPROACH", methodTitle: "Two methods.", methodTitleSecond: "One clearer choice.",
      methodDescription: "Your priorities become criterion weights, then each camera is compared against the best and worst performances.",
      methodAhp: "Your priorities become weights.", methodTopsis: "Cameras are ranked for you.", methodFoot: "Transparent, personalized analysis",
      selection: "YOUR SELECTION", resultsTitle: "Cameras that fit you.", resultsMeta: "AHP + TOPSIS",
      methodSwitchLabel: "RANKING METHOD", methodAhpButton: "AHP weighted sum", methodTopsisButton: "TOPSIS",
      rankingTitle: "The complete ranking", rankingSubtitle: "Compare scores and explore each model.",
      legendAhp: "AHP", legendTopsis: "TOPSIS", scoreExplanation: "Scores show relative closeness to your ideal camera—not an absolute quality rating.",
      bestPick: "BEST MATCH FOR YOU", scoreMatch: "Match score", selectedMethod: "Selected method",
      noCamerasResults: "Add a camera to the catalog to get your recommendation.", noCriteria: "No active criteria.",
      strengths: "Strengths:", consider: "Consider:", balanced: "A balanced fit across your top priorities.",
      addYourOwn: "MAKE IT YOURS", catalogTitle: "A catalog that grows with you.",
      catalogDescription: "Add your favorite models and tailor the criteria to your needs.",
      addCamera: "Add a camera", addCriterion: "Add a criterion", reset: "Reset to defaults",
      cameraEntryAria: "Choose how to add a camera", browseLibrary: "Browse camera library",
      enterManually: "Enter details manually",
      libraryIntro: "Choose an additional camera model. Its specifications will be prefilled and you can edit them before adding.",
      searchCameras: "Search cameras", searchPlaceholder: "Search by model, brand, or sensor format",
      libraryAvailable: "{count} camera models available",
      selectToAdd: "Select a model to review its details", availableCamerasAria: "Available camera models",
      noLibraryMatches: "No matching cameras found. Try another search, or enter details manually.",
      libraryDisclaimer: "Prices are approximate body-only US dollars; video and handling scores are editorial estimates. Check current local specifications and pricing.",
      cameraDetails: "CAMERA DETAILS", manualCameraDetails: "CAMERA DETAILS", libraryCameraDetails: "REVIEW & EDIT SPECIFICATIONS",
      librarySelectedSummary: "Body price: {price} · Weight: {weight} · Resolution: {resolution}",
      chooseDifferentCamera: "Choose a different camera",
      addToCatalog: "Add to catalog", saveChanges: "Save changes", close: "Close",
      selectCamera: "Select camera", libraryPrice: "Body", libraryWeight: "Weight",
      libraryResolution: "Resolution", libraryBattery: "Battery", cameraAlreadyAdded: "This camera is already in your catalog.",
      cameraAddedFromLibrary: "Camera added to your catalog.", cameraAlreadyExists: "This camera is already in your catalog.",
      savedLocal: "Saved on this device", model: "MODEL", tags: "TAGS", actions: "ACTIONS",
      min: "MIN", max: "MAX", edit: "Edit", delete: "Delete", noCameras: "No cameras yet. Add one to get started.",
      expertSection: "EXPERT WORKSPACE", expertTitle: "AHP pairwise comparison matrix",
      expertDescription: "Compare criteria in pairs using Saaty’s 1–9 scale. Reciprocal values are applied automatically.",
      consistency: "Consistency index", consistencyCaption: "Consistency Ratio (CR) · recommended threshold 0.10",
      consistent: "Your comparisons are consistent (CR < 0.10).",
      inconsistent: "Your comparisons are inconsistent (CR ≥ 0.10). Review some comparisons.",
      noCriteriaMatrix: "Add a criterion to build the matrix.", noCriteriaConsistency: "No active criteria to compare.",
      reciprocal: "Reciprocal", compare: "Compare {a} with {b}",
      addCameraTitle: "Add a camera", editCameraTitle: "Edit camera", catalogEyebrow: "CATALOG",
      modelName: "Model name", brand: "Brand", tagsField: "Tags", description: "Short description",
      cameraDescriptionPlaceholder: "A versatile hybrid for photo and video.", valuesByCriterion: "Values for each criterion",
      addCriterionTitle: "Add a criterion", editCriterionTitle: "Edit criterion", criteriaEyebrow: "CRITERIA",
      criterionName: "Criterion name", unit: "Unit", direction: "Direction", maximize: "Maximize — higher is better",
      minimize: "Minimize — lower is better", defaultValue: "Default value for existing cameras", cancel: "Cancel",
      save: "Save", cameraNamePlaceholder: "e.g. Sony Alpha a7 IV", brandPlaceholder: "Sony",
      tagsPlaceholder: "Full Frame, Hybrid", criterionPlaceholder: "e.g. Stabilization", unitPlaceholder: "/10",
      catalogLabel: "camera", catalogLabelPlural: "cameras", criterionLabel: "active criterion", criterionLabelPlural: "active criteria",
      analyzedCamera: "camera analyzed", analyzedCameras: "cameras analyzed", deleteCameraConfirm: "Remove {name} from the catalog?",
      deleteCriterionConfirm: "Remove “{name}” and its values from every camera?",
      keepCriterion: "The catalog must keep at least one criterion.",
      confirmReset: "Reset the catalog, criteria, and AHP comparisons to their default values?",
      dataReset: "Default data restored.", cameraDeleted: "Camera removed from the catalog.",
      criterionDeleted: "Criterion removed.", cameraUpdated: "Camera updated.", cameraAdded: "Camera added to the catalog.",
      criterionUpdated: "Criterion updated.", criterionAdded: "Criterion added to the catalog.",
      dataInvalid: "Saved data could not be read. Showing the default catalog.",
      saveError: "Unable to save: check available browser storage.",
      calculating: "Calculating your recommendations…",
      serverError: "Could not calculate recommendations. Make sure the Python app server is running.",
      serverErrorDetail: "Calculation failed: {error}",
      appFooter: "A clearer decision, one image at a time.", scoresIndicative: "Scores are indicative.",
      formatFullFrame: "Full Frame", photo: "Photo", beginner: "Beginner", videoTag: "Video", travel: "Travel",
      versatile: "Versatile", hybrid: "Hybrid", profileHighResolution: "High resolution photo",
      fallbackPrompt: "How important is {criterion}?", ratingAria: "{criterion}, importance from 1 to 5",
      attentionPrice: "How important is a lower price?", attentionWeight: "How important is a lighter camera?",
      attentionResolution: "How important is photo resolution?", attentionBattery: "How important is battery life?",
      attentionVideo: "How important is video?", attentionHandling: "How important are autofocus and handling?",
      attentionGeneric: "How important is {criterion}?", resetLanguage: "Language preference saved."
    },
    id: {
      appTitle: "Focus — Temukan kamera Anda", appDescription: "Temukan kamera yang sesuai prioritas Anda dengan AHP dan TOPSIS.",
      languageLabel: "Bahasa", languageAria: "Pilih bahasa", mainNavigation: "Navigasi utama", homeAria: "Focus, beranda", profilesAria: "Profil cepat",
      methodGroupAria: "Pilih metode peringkat", navFinder: "Cari kamera saya", navCatalog: "Katalog", expertMode: "Mode ahli",
      eyebrow: "PILIHAN TEPAT, TANPA TEBAKAN", heroTitle: "Kamera berikutnya.", heroTitleAccent: "Pilihan yang tepat.",
      heroDescription: "Ceritakan hal yang penting bagi Anda. Kami akan membandingkan kamera dan menemukan yang paling sesuai.",
      heroNoteTitle: "Rekomendasi yang dibuat untuk Anda", heroNoteText: "Bukan untuk semua orang.", heroCta: "Temukan kamera Anda",
      heroImageLabel: "SIAP MENGABADIKAN MOMEN", inspirationKicker: "MULAI DARI CARA ANDA MELIHAT DUNIA",
      inspirationTitle: "Setiap cerita punya awal.", storyTravelKicker: "JELAJAHI LEBIH JAUH",
      storyTravelTitle: "Untuk perjalanan baru", storyVideoKicker: "DI BALIK LENSA",
      storyVideoTitle: "Untuk cerita yang Anda bagikan", storyPhotoKicker: "LIHAT SETIAP DETAIL",
      storyPhotoTitle: "Untuk hal-hal istimewa", cameraImageLabel: "GAMBAR ILUSTRASI",
      finderAria: "Atur prioritas Anda", priorities: "PRIORITAS ANDA", prioritiesTitle: "Apa yang paling penting bagi Anda?",
      scaleLow: "Kurang penting", scaleHigh: "Sangat penting", quickProfiles: "ATAU PILIH PROFIL CEPAT",
      profileTravel: "Perjalanan & vlog", profileVideo: "Kreator video", profileResolution: "Resolusi tinggi", profileBudget: "Anggaran terbatas",
      tagWildlife: "Satwa liar", tagMicroFourThirds: "Micro Four Thirds",
      criterionPrice: "Harga bodi", criterionWeight: "Berat dengan baterai", criterionResolution: "Resolusi sensor",
      criterionBattery: "Daya tahan baterai CIPA", criterionVideo: "Kemampuan video", criterionHandling: "Fokus otomatis & ergonomi",
      unitShots: "bidikan", tagFullFrame: "Full Frame", tagPhoto: "Foto", tagBeginner: "Pemula", tagVideo: "Video",
      tagTravel: "Perjalanan", tagVersatile: "Serbaguna", tagHybrid: "Hybrid", tagApsc: "APS-C",
      cameraDescSonyA7: "Kamera hybrid full-frame serbaguna untuk foto dan video.",
      cameraDescNikonZ6: "Kamera hybrid responsif untuk mengikuti aksi dan membuat video.",
      cameraDescFujiXT5: "Ringkas dan tajam, dengan sensor resolusi tinggi serta desain retro.",
      cameraDescCanonR50: "Ringan, mudah diakses, dan mudah dipelajari.",
      cameraDescCanonR6: "Fokus otomatis mengesankan dan performa foto serbaguna.",
      cameraDescSonyFX30: "Kamera sinema ringkas dengan fitur video untuk kreator.",
      cameraDescFujiXS20: "Kamera perjalanan dengan stabilisasi dan daya tahan baterai lama.",
      cameraDescPanasonicS5: "Stabilisasi efektif dan fitur video canggih dalam bodi tangguh.",
      cameraDescNikonZ50: "Kamera hybrid APS-C yang mudah digunakan dengan fokus otomatis generasi baru.",
      cameraDescSonya6700: "Ringkas dan bertenaga, dengan fokus otomatis cerdas dan video 4K.",
      privateNote: "Preferensi Anda tetap tersimpan pribadi di perangkat ini.", calculate: "Hitung rekomendasi saya",
      methodLabel: "METODE KAMI", methodTitle: "Dua metode.", methodTitleSecond: "Satu pilihan lebih tepat.",
      methodDescription: "Prioritas Anda menjadi bobot kriteria, lalu setiap kamera dibandingkan dengan performa terbaik dan terburuk.",
      methodAhp: "Prioritas Anda menjadi bobot.", methodTopsis: "Kamera diurutkan untuk Anda.", methodFoot: "Analisis transparan dan personal",
      selection: "PILIHAN ANDA", resultsTitle: "Kamera yang sesuai untuk Anda.", resultsMeta: "AHP + TOPSIS",
      methodSwitchLabel: "METODE PERINGKAT", methodAhpButton: "Jumlah berbobot AHP", methodTopsisButton: "TOPSIS",
      rankingTitle: "Peringkat lengkap", rankingSubtitle: "Bandingkan skor dan lihat setiap model.",
      legendAhp: "AHP", legendTopsis: "TOPSIS", scoreExplanation: "Skor menunjukkan kedekatan relatif dengan kamera ideal Anda, bukan penilaian kualitas mutlak.",
      bestPick: "PILIHAN TERBAIK UNTUK ANDA", scoreMatch: "Skor kecocokan", selectedMethod: "Metode terpilih",
      noCamerasResults: "Tambahkan kamera ke katalog untuk mendapatkan rekomendasi.", noCriteria: "Tidak ada kriteria aktif.",
      strengths: "Kelebihan:", consider: "Perlu dipertimbangkan:", balanced: "Cocok secara seimbang dengan prioritas utama Anda.",
      addYourOwn: "SESUAIKAN SENDIRI", catalogTitle: "Katalog yang berkembang bersama Anda.",
      catalogDescription: "Tambahkan model favorit dan sesuaikan kriterianya dengan kebutuhan Anda.",
      addCamera: "Tambah kamera", addCriterion: "Tambah kriteria", reset: "Kembalikan default",
      cameraEntryAria: "Pilih cara menambahkan kamera", browseLibrary: "Jelajahi katalog kamera",
      enterManually: "Isi detail secara manual",
      libraryIntro: "Pilih model kamera tambahan. Spesifikasinya akan terisi otomatis dan dapat Anda ubah sebelum menambahkan.",
      searchCameras: "Cari kamera", searchPlaceholder: "Cari berdasarkan model, merek, atau format sensor",
      libraryAvailable: "{count} model kamera tersedia",
      selectToAdd: "Pilih model untuk melihat detailnya", availableCamerasAria: "Model kamera yang tersedia",
      noLibraryMatches: "Kamera tidak ditemukan. Coba pencarian lain atau isi detail secara manual.",
      libraryDisclaimer: "Harga perkiraan bodi saja dalam dolar AS; skor video dan ergonomi merupakan estimasi editorial. Periksa spesifikasi dan harga lokal terkini.",
      cameraDetails: "DETAIL KAMERA", manualCameraDetails: "DETAIL KAMERA", libraryCameraDetails: "PERIKSA & UBAH SPESIFIKASI",
      librarySelectedSummary: "Harga bodi: {price} · Berat: {weight} · Resolusi: {resolution}",
      chooseDifferentCamera: "Pilih kamera lain",
      addToCatalog: "Tambahkan ke katalog", saveChanges: "Simpan perubahan", close: "Tutup",
      selectCamera: "Pilih kamera", libraryPrice: "Bodi", libraryWeight: "Berat",
      libraryResolution: "Resolusi", libraryBattery: "Baterai", cameraAlreadyAdded: "Kamera ini sudah ada di katalog Anda.",
      cameraAddedFromLibrary: "Kamera ditambahkan ke katalog.", cameraAlreadyExists: "Kamera ini sudah ada di katalog Anda.",
      savedLocal: "Tersimpan di perangkat ini", model: "MODEL", tags: "TAG", actions: "TINDAKAN",
      min: "MIN", max: "MAKS", edit: "Ubah", delete: "Hapus", noCameras: "Belum ada kamera. Tambahkan untuk memulai.",
      expertSection: "RUANG KERJA AHLI", expertTitle: "Matriks perbandingan berpasangan AHP",
      expertDescription: "Bandingkan kriteria berpasangan menggunakan skala Saaty 1–9. Nilai kebalikan diterapkan otomatis.",
      consistency: "Indeks konsistensi", consistencyCaption: "Consistency Ratio (CR) · ambang yang disarankan 0,10",
      consistent: "Perbandingan Anda konsisten (CR < 0,10).",
      inconsistent: "Perbandingan Anda tidak konsisten (CR ≥ 0,10). Tinjau beberapa perbandingan.",
      noCriteriaMatrix: "Tambahkan kriteria untuk membuat matriks.", noCriteriaConsistency: "Tidak ada kriteria aktif untuk dibandingkan.",
      reciprocal: "Nilai kebalikan", compare: "Bandingkan {a} dengan {b}",
      addCameraTitle: "Tambah kamera", editCameraTitle: "Ubah kamera", catalogEyebrow: "KATALOG",
      modelName: "Nama model", brand: "Merek", tagsField: "Tag", description: "Deskripsi singkat",
      cameraDescriptionPlaceholder: "Kamera hybrid serbaguna untuk foto dan video.", valuesByCriterion: "Nilai untuk setiap kriteria",
      addCriterionTitle: "Tambah kriteria", editCriterionTitle: "Ubah kriteria", criteriaEyebrow: "KRITERIA",
      criterionName: "Nama kriteria", unit: "Satuan", direction: "Arah", maximize: "Maksimalkan — nilai lebih tinggi lebih baik",
      minimize: "Minimalkan — nilai lebih rendah lebih baik", defaultValue: "Nilai default untuk kamera yang ada", cancel: "Batal",
      save: "Simpan", cameraNamePlaceholder: "cth. Sony Alpha a7 IV", brandPlaceholder: "Sony",
      tagsPlaceholder: "Full Frame, Hybrid", criterionPlaceholder: "cth. Stabilisasi", unitPlaceholder: "/10",
      catalogLabel: "kamera", catalogLabelPlural: "kamera", criterionLabel: "kriteria aktif", criterionLabelPlural: "kriteria aktif",
      analyzedCamera: "kamera dianalisis", analyzedCameras: "kamera dianalisis", deleteCameraConfirm: "Hapus {name} dari katalog?",
      deleteCriterionConfirm: "Hapus “{name}” dan nilainya dari semua kamera?",
      keepCriterion: "Katalog harus memiliki setidaknya satu kriteria.",
      confirmReset: "Kembalikan katalog, kriteria, dan perbandingan AHP ke nilai default?",
      dataReset: "Data default telah dipulihkan.", cameraDeleted: "Kamera dihapus dari katalog.",
      criterionDeleted: "Kriteria dihapus.", cameraUpdated: "Kamera diperbarui.", cameraAdded: "Kamera ditambahkan ke katalog.",
      criterionUpdated: "Kriteria diperbarui.", criterionAdded: "Kriteria ditambahkan ke katalog.",
      dataInvalid: "Data tersimpan tidak dapat dibaca. Menampilkan katalog default.",
      saveError: "Tidak dapat menyimpan: periksa ruang penyimpanan browser.",
      calculating: "Menghitung rekomendasi Anda…",
      serverError: "Rekomendasi gagal dihitung. Pastikan server aplikasi Python berjalan.",
      serverErrorDetail: "Perhitungan gagal: {error}",
      appFooter: "Keputusan lebih mudah, satu gambar dalam satu waktu.", scoresIndicative: "Skor hanya sebagai panduan.",
      formatFullFrame: "Full Frame", photo: "Foto", beginner: "Pemula", videoTag: "Video", travel: "Perjalanan",
      versatile: "Serbaguna", hybrid: "Hybrid", profileHighResolution: "Foto resolusi tinggi",
      fallbackPrompt: "Seberapa penting {criterion}?", ratingAria: "{criterion}, tingkat kepentingan 1 sampai 5",
      attentionPrice: "Seberapa penting harga yang lebih rendah?", attentionWeight: "Seberapa penting kamera yang lebih ringan?",
      attentionResolution: "Seberapa penting resolusi foto?", attentionBattery: "Seberapa penting daya tahan baterai?",
      attentionVideo: "Seberapa penting kemampuan video?", attentionHandling: "Seberapa penting fokus otomatis dan ergonomi?",
      attentionGeneric: "Seberapa penting {criterion}?", resetLanguage: "Preferensi bahasa disimpan."
    }
  };

  let language = localStorage.getItem("focus-camera-dss-language") || "en";
  if (!messages[language]) language = "en";

  function translate(key, replacements) {
    let text = (messages[language] && messages[language][key]) || messages.en[key] || key;
    Object.keys(replacements || {}).forEach(name => {
      text = text.replaceAll("{" + name + "}", String(replacements[name]));
    });
    return text;
  }

  function apply() {
    document.documentElement.lang = language === "id" ? "id" : "en";
    document.title = translate("appTitle");
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = translate("appDescription");
    document.querySelectorAll("[data-i18n]").forEach(element => {
      element.textContent = translate(element.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
      element.placeholder = translate(element.dataset.i18nPlaceholder);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(element => {
      element.setAttribute("aria-label", translate(element.dataset.i18nAria));
    });
    const selector = document.querySelector("#language-select");
    if (selector) selector.value = language;
  }

  document.addEventListener("DOMContentLoaded", apply);
  window.I18n = {
    t: translate,
    getLanguage: () => language,
    setLanguage(value) {
      if (!messages[value]) return;
      language = value;
      localStorage.setItem("focus-camera-dss-language", value);
      apply();
      window.dispatchEvent(new CustomEvent("focus-language-change"));
    }
  };
})();
