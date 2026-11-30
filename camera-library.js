/* Supplemental, locally bundled camera presets; selectable into the main catalog. */
(function () {
  const cameras = [
    { id: "sony-a7c-ii", name: "Sony α7C II", brand: "Sony", tags: ["Full Frame", "Travel"], values: { price: 2198, weight: 514, resolution: 33, battery: 530, video: 9, handling: 9 } },
    { id: "sony-a7r-v", name: "Sony α7R V", brand: "Sony", tags: ["Full Frame", "Photo"], values: { price: 3898, weight: 723, resolution: 61, battery: 530, video: 9, handling: 9 } },
    { id: "sony-zv-e10-ii", name: "Sony ZV-E10 II", brand: "Sony", tags: ["APS-C", "Video"], values: { price: 999, weight: 377, resolution: 26, battery: 610, video: 9, handling: 8 } },
    { id: "canon-eos-r8", name: "Canon EOS R8", brand: "Canon", tags: ["Full Frame", "Travel"], values: { price: 1499, weight: 461, resolution: 24.2, battery: 370, video: 9, handling: 8 } },
    { id: "canon-eos-r7", name: "Canon EOS R7", brand: "Canon", tags: ["APS-C", "Wildlife"], values: { price: 1499, weight: 612, resolution: 32.5, battery: 660, video: 9, handling: 9 } },
    { id: "canon-eos-r10", name: "Canon EOS R10", brand: "Canon", tags: ["APS-C", "Beginner"], values: { price: 979, weight: 429, resolution: 24.2, battery: 450, video: 8, handling: 8 } },
    { id: "fujifilm-xh2", name: "Fujifilm X-H2", brand: "Fujifilm", tags: ["APS-C", "Photo"], values: { price: 1999, weight: 660, resolution: 40, battery: 680, video: 9, handling: 8 } },
    { id: "fujifilm-xh2s", name: "Fujifilm X-H2S", brand: "Fujifilm", tags: ["APS-C", "Video"], values: { price: 2499, weight: 660, resolution: 26.1, battery: 720, video: 10, handling: 9 } },
    { id: "fujifilm-x100vi", name: "Fujifilm X100VI", brand: "Fujifilm", tags: ["APS-C", "Travel"], values: { price: 1599, weight: 521, resolution: 40, battery: 450, video: 8, handling: 8 } },
    { id: "nikon-z8", name: "Nikon Z8", brand: "Nikon", tags: ["Full Frame", "Wildlife"], values: { price: 3997, weight: 910, resolution: 45.7, battery: 340, video: 10, handling: 10 } },
    { id: "nikon-zf", name: "Nikon Zf", brand: "Nikon", tags: ["Full Frame", "Photo"], values: { price: 1999, weight: 710, resolution: 24.5, battery: 380, video: 9, handling: 8 } },
    { id: "nikon-z30", name: "Nikon Z30", brand: "Nikon", tags: ["APS-C", "Beginner"], values: { price: 709, weight: 405, resolution: 20.9, battery: 330, video: 8, handling: 7 } },
    { id: "panasonic-gh7", name: "Panasonic Lumix GH7", brand: "Panasonic", tags: ["Micro Four Thirds", "Video"], values: { price: 2197, weight: 805, resolution: 25.2, battery: 380, video: 10, handling: 8 } },
    { id: "panasonic-g9-ii", name: "Panasonic Lumix G9 II", brand: "Panasonic", tags: ["Micro Four Thirds", "Wildlife"], values: { price: 1897, weight: 658, resolution: 25.2, battery: 390, video: 9, handling: 9 } },
    { id: "panasonic-s9", name: "Panasonic Lumix S9", brand: "Panasonic", tags: ["Full Frame", "Travel"], values: { price: 1499, weight: 486, resolution: 24.2, battery: 470, video: 9, handling: 7 } },
    { id: "om-system-om1-ii", name: "OM System OM-1 Mark II", brand: "OM System", tags: ["Micro Four Thirds", "Wildlife"], values: { price: 2399, weight: 599, resolution: 20.4, battery: 500, video: 10, handling: 9 } },
    { id: "om-system-om5", name: "OM System OM-5", brand: "OM System", tags: ["Micro Four Thirds", "Travel"], values: { price: 1199, weight: 414, resolution: 20.4, battery: 310, video: 8, handling: 8 } },
    { id: "leica-q3", name: "Leica Q3", brand: "Leica", tags: ["Full Frame", "Photo"], values: { price: 5995, weight: 743, resolution: 60, battery: 350, video: 8, handling: 8 } },
    { id: "ricoh-gr-iiix", name: "Ricoh GR IIIx", brand: "Ricoh", tags: ["APS-C", "Travel"], values: { price: 999, weight: 262, resolution: 24.2, battery: 200, video: 4, handling: 7 } },
    { id: "pentax-k3-iii", name: "Pentax K-3 Mark III", brand: "Ricoh Imaging", tags: ["APS-C", "Wildlife"], values: { price: 1999, weight: 820, resolution: 25.7, battery: 800, video: 6, handling: 8 } },
    { id: "canon-eos-r5-ii", name: "Canon EOS R5 Mark II", brand: "Canon", tags: ["Full Frame", "Video"], values: { price: 4299, weight: 746, resolution: 45, battery: 340, video: 10, handling: 10 } },
    { id: "sony-a1-ii", name: "Sony Alpha 1 II", brand: "Sony", tags: ["Full Frame", "Wildlife"], values: { price: 6498, weight: 743, resolution: 50.1, battery: 420, video: 10, handling: 10 } },
    { id: "fujifilm-xm5", name: "Fujifilm X-M5", brand: "Fujifilm", tags: ["APS-C", "Video"], values: { price: 899, weight: 355, resolution: 26.1, battery: 440, video: 9, handling: 7 } }
  ];

  window.CameraLibrary = cameras;
})();
