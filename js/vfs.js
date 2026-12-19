/**
 * Virtual File System (VFS) for Hashibur Reza Kallol's Portfolio
 * Archival data store with localStorage persistence and JSON import/export.
 */

export const PORTFOLIO_OWNER = "Hashibur Reza Kallol";
export const CONTACT_EMAIL = "kallolreza@gmail.com";
const VFS_STORAGE_KEY = "hrk_leopard_vfs_v1";

export const DEFAULT_VFS_ROOT = {
  id: "root",
  name: "Hashibur Reza Kallol",
  path: "/",
  type: "folder",
  kind: "Home Folder",
  modified: "Dec 19, 2026",
  children: [
    {
      id: "about",
      name: "About",
      path: "/About",
      type: "folder",
      kind: "Folder",
      modified: "Dec 19, 2026",
      children: [
        {
          id: "bio",
          name: "Bio.txt",
          path: "/About/Bio.txt",
          type: "file",
          category: "document",
          kind: "Archival Biography",
          year: "2009–Present",
          role: "Film Director, Journalist, Media Executive, Writer & Poet",
          status: "Active",
          imageUrl: "./assets/photos/kallol-portrait.jpg",
          modified: "Dec 19, 2026",
          summary: "Bangladeshi film director, journalist, media executive, writer, and poet.",
          paragraphs: [
            "Hashibur Reza Kallol is a Bangladeshi film director (active 2009–present), journalist, media executive, writer, and poet.",
            "He began his career as a photographer at Prothom Alo, building a strong visual storytelling foundation in photojournalism.",
            "He later served as Multimedia Editor / Star Multimedia at The Daily Star, bridging print, digital, and broadcast narratives."
          ],
          highlights: [
            "Active in Bangladeshi cinema and media (2009–present)",
            "Started career as a photographer at Prothom Alo",
            "Multimedia Editor / Star Multimedia at The Daily Star"
          ]
        },
        {
          id: "doctorates",
          name: "Doctorates-and-Education.txt",
          path: "/About/Doctorates-and-Education.txt",
          type: "file",
          category: "document",
          kind: "Academic & Honors Record",
          year: "Academic & 2026",
          role: "Sociology & Social Work Graduate • Honorary Doctorates",
          status: "Archival Record",
          modified: "Dec 19, 2026",
          summary: "Academic degrees in Sociology & Social Work and 2026 honorary doctorates.",
          paragraphs: [
            "Academic Degrees: Honours & Masters in Sociology & Social Work from Gono Bishwabidyalay.",
            "Honorary Doctorates (2026): Conferred by Chania International University (Greece) and Cedarbrook University USA."
          ],
          highlights: [
            "Honours in Sociology & Social Work — Gono Bishwabidyalay",
            "Masters in Sociology & Social Work — Gono Bishwabidyalay",
            "Honorary Doctorate (2026) — Chania International University (Greece)",
            "Honorary Doctorate (2026) — Cedarbrook University USA"
          ]
        },
        {
          id: "attoprotikriti",
          name: "Attoprotikriti.txt",
          path: "/About/Attoprotikriti.txt",
          type: "file",
          category: "document",
          kind: "Literary & Archival Monograph",
          year: "Archival Edition",
          role: "Author & Poet",
          status: "Published Archive",
          modified: "Dec 19, 2026",
          summary: "Attoprotikriti (আত্মপ্রতিকৃতি) — কাব্যগ্রন্থ ও কল্যাণী কাজী’র আশীর্বাদ বাণী।",
          paragraphs: [
            "“আত্মপ্রতিকৃতি” বইয়ের ফ্ল্যাপের লেখা — জাতীয় কবি কাজী নজরুল ইসলামের পুত্রবধূ কল্যাণী কাজী’র আশীর্বাদ বাণী :",
            "কবির ব্যক্তি হৃদয়ের অনুভূতির প্রকাশনার গতিই কবির মূল অবলম্বন। এই কথাই মনে পড়লো কল্লোলের কবিতা পাঠ করে। ক্ষুদ্র কিন্তু পূর্ণাঙ্গ ও নিটোল একটা কাব্যগ্রন্থে কবি আমাদের সামনে উপস্থিত করেছেন কিছু কবিতা, যেগুলো তাঁর হৃদয়ের প্রগাঢ় উজ্জ্বল অনুভূতির বাষ্পে ভরানো। কবিতাগুলির আন্তরিকতা অনুভব করার মত। একটা সংবেদনশীল মনের স্পর্শে লেখাগুলি অনুভূতি-গম্য হয়ে উঠেছে। আন্তরিক লেখাগুলি পাঠক-পাঠিকার হৃদয় ও মনে পৌঁছে যাবে বলে আশা রাখি।"
          ],
          highlights: [
            "বই: আত্মপ্রতিকৃতি (Attoprotikriti)",
            "আশীর্বাদ বাণী: কল্যাণী কাজী (জাতীয় কবি কাজী নজরুল ইসলামের পুত্রবধূ)"
          ]
        },
        {
          id: "family",
          name: "Family.txt",
          path: "/About/Family.txt",
          type: "file",
          category: "document",
          kind: "Biographical Archive",
          year: "Archive",
          role: "Personal & Family Chronicle",
          status: "Archival Entry",
          modified: "Dec 19, 2026",
          summary: "Personal and family chronicle.",
          paragraphs: [
            "Archival record documenting Hashibur Reza Kallol's family heritage and personal milestones alongside his creative life in Dhaka."
          ],
          highlights: [
            "Biographical & family chronicle entry"
          ]
        }
      ]
    },
    {
      id: "films",
      name: "Films",
      path: "/Films",
      type: "folder",
      kind: "Folder",
      modified: "Dec 19, 2026",
      children: [
        {
          id: "andho-nirangam",
          name: "Andho-Nirangam.md",
          path: "/Films/Andho-Nirangam.md",
          type: "file",
          category: "film",
          kind: "Feature Film Dossier",
          year: "2011",
          role: "Writer & Director",
          status: "Released",
          imageUrl: "./assets/photos/andho-nirangam-still.jpg",
          youtubeId: "OwuZB4M2TtQ",
          youtubeUrl: "https://youtu.be/OwuZB4M2TtQ?si=-6U71g6sEFetfG5u",
          modified: "Dec 19, 2026",
          summary: "Docu-fiction film written and directed by Hashibur Reza Kallol (2011).",
          paragraphs: [
            "Andho Nirangam (2011) is a docu-fiction film written and directed by Hashibur Reza Kallol.",
            "The film explores modern Baul traditions and the enduring philosophical legacy of Lalon Shah."
          ],
          highlights: [
            "Format: Docu-fiction feature",
            "Release Year: 2011",
            "Themes: Modern Bauls, Lalon Shah's philosophy"
          ]
        },
        {
          id: "swatta",
          name: "Swatta.md",
          path: "/Films/Swatta.md",
          type: "file",
          category: "film",
          kind: "Feature Film Dossier",
          year: "2017",
          role: "Director",
          status: "Released — Bachsas Award Winner",
          imageUrl: "./assets/photos/swatta-still.jpg",
          youtubeId: "TFcPm0EEQnI",
          youtubeUrl: "https://youtu.be/TFcPm0EEQnI?si=isVPVEh05eAHbuh7",
          modified: "Dec 19, 2026",
          summary: "Romantic tragedy starring Shakib Khan and Paoli Dam (2017).",
          paragraphs: [
            "Swatta (2017) is a Bangladeshi romantic tragedy directed by Hashibur Reza Kallol, starring Shakib Khan and Paoli Dam.",
            "The film earned widespread critical recognition and won the Bachsas Award for Best Director."
          ],
          highlights: [
            "Cast: Shakib Khan, Paoli Dam",
            "Release Year: 2017",
            "Music: Bappa Mazumder (feat. James, Momtaz Begum, Samina Chowdhury, Kona)",
            "Recognition: Bachsas Award — Best Director"
          ]
        },
        {
          id: "kobi",
          name: "Kobi.md",
          path: "/Films/Kobi.md",
          type: "file",
          category: "film",
          kind: "Feature Film Dossier",
          year: "In Production",
          role: "Director",
          status: "Feature Project",
          modified: "Dec 19, 2026",
          summary: "Feature film project directed by Hashibur Reza Kallol, starring Sariful Razz and Idhika Paul.",
          paragraphs: [
            "Kobi is a feature film directed by Hashibur Reza Kallol, starring Sariful Razz and Idhika Paul.",
            "The project continues his focus on character-driven Bengali cinema."
          ],
          highlights: [
            "Format: Feature Film",
            "Cast: Sariful Razz, Idhika Paul",
            "Role: Director"
          ]
        }
      ]
    },
    {
      id: "media-leadership",
      name: "Media-and-Leadership",
      path: "/Media-and-Leadership",
      type: "folder",
      kind: "Folder",
      modified: "Dec 19, 2026",
      children: [
        {
          id: "channel-9",
          name: "Channel-9.txt",
          path: "/Media-and-Leadership/Channel-9.txt",
          type: "file",
          category: "document",
          kind: "Executive Leadership Record",
          year: "Executive Tenure",
          role: "Chief Executive Officer (CEO)",
          status: "Media Leadership",
          modified: "Dec 19, 2026",
          summary: "Chief Executive Officer (CEO) at Channel 9.",
          paragraphs: [
            "Hashibur Reza Kallol served as Chief Executive Officer (CEO) at Channel 9, guiding broadcast programming, editorial strategy, and network operations."
          ],
          highlights: [
            "Role: Chief Executive Officer (CEO), Channel 9",
            "Scope: Broadcast strategy, programming, and executive leadership"
          ]
        },
        {
          id: "tv-commercials",
          name: "TV-and-Commercials.txt",
          path: "/Media-and-Leadership/TV-and-Commercials.txt",
          type: "file",
          category: "film",
          kind: "Broadcast & Commercial Archive",
          year: "Broadcast & Commercials",
          role: "Director, Producer & Editorial Contributor",
          status: "Active Portfolio",
          modified: "Dec 19, 2026",
          summary: "Television programs, institutional documentaries, TVCs, and editorial stints.",
          paragraphs: [
            "Television Programs: Kothai Pabo Taare, Nijere Khuji Phiri, Shongbad Nepotthe, and Ekusheyer Chokh.",
            "Documentaries: Institutional and cultural works including projects for USAID and AVRDC.",
            "Television Commercials (TVCs): Campaigns for Samsung, GPH Ispat, Shah Cement, Grameenphone, and Gazi Tyres.",
            "Editorial & Broadcast Stints: Daily Naya Shatabdi, ETV, GTV, Bangla Vision, and Boishakhi Television."
          ],
          highlights: [
            "TV Programs: Kothai Pabo Taare, Nijere Khuji Phiri, Shongbad Nepotthe, Ekusheyer Chokh",
            "Documentaries: USAID, AVRDC, cultural works",
            "TVCs: Samsung, GPH Ispat, Shah Cement, Grameenphone, Gazi Tyres",
            "Editorial Stints: Daily Naya Shatabdi, ETV, GTV, Bangla Vision, Boishakhi Television"
          ]
        },
        {
          id: "jury-awards",
          name: "Jury-and-Awards.txt",
          path: "/Media-and-Leadership/Jury-and-Awards.txt",
          type: "file",
          category: "document",
          kind: "Honors & Jury Archive",
          year: "2017–Present",
          role: "Award Laureate & Festival Jury Chairman",
          status: "Archival Record",
          modified: "Dec 19, 2026",
          summary: "Bachsas Award, Tele Cine International Short Film Festival Jury Board Chairman, and festival honors.",
          paragraphs: [
            "Bachsas Award: Winner for Best Director for the feature film Swatta (2017).",
            "Festival Leadership: Served as Jury Board Chairman at the Tele Cine International Short Film Festival.",
            "Recognized across regional and international film and cultural forums."
          ],
          highlights: [
            "Bachsas Award — Best Director (Swatta)",
            "Tele Cine International Short Film Festival — Jury Board Chairman"
          ]
        }
      ]
    },
    {
      id: "music-poetry",
      name: "Music-and-Poetry",
      path: "/Music-and-Poetry",
      type: "folder",
      kind: "Folder",
      modified: "Dec 19, 2026",
      children: [
        {
          id: "ami-toke-chai",
          name: "Ami-Toke-Chai.txt",
          path: "/Music-and-Poetry/Ami-Toke-Chai.txt",
          type: "file",
          category: "music",
          kind: "Music & Lyrics",
          year: "2017",
          role: "Lyricist & Film Director (Swatta)",
          status: "Soundtrack Release",
          imageUrl: "./assets/photos/ami-toke-chai-still.jpg",
          youtubeId: "eBgK7dYcjVo",
          youtubeUrl: "https://youtu.be/eBgK7dYcjVo?si=lny8hKbGcKEpmeiC",
          modified: "Dec 19, 2026",
          summary: "\"আমি তোকে ছুঁতে চাই\" (Ami Toke Chute Chai) — Swatta soundtrack (music by Bappa Mazumder).",
          paragraphs: [
            "\"আমি তোকে ছুঁতে চাই\" (Ami Toke Chute Chai) is a signature track from the 2017 feature film Swatta, composed by Bappa Mazumder."
          ],
          stanzas: [
            "আমি তোকে ছুঁতে চাই, হাতে কিংবা অজুহাতে\nআমি তোকে পেতে চাই, অভিমানের ভাষাতে\nআমি তোকে পেতে চাই, ভর দুপুর আর জোৎস্না রাতে\nআমি তোকে পেতে চাই, ঘৃণা আর আঘাতে",
            "আমি তোকে পেতে চাই, বই খাতার সব পাতাতে\nআমি তোকে পেতে চাই, জীবনটাকে সাজাতে\nআমি তোকে পেতে চাই, ভর দুপুর আর জোৎস্না রাতে\nআমি তোকে পেতে চাই, ঘৃণা আর আঘাতে",
            "আমি তোকে পেতে চাই, আমার মাঝের শূন্যতায়\nআমি তোকে পেতে চাই, পূর্ণতা অপূর্ণতায়\nআমি তোকে পেতে চাই, ভর দুপুর আর জোৎস্না রাতে\nআমি তোকে পেতে চাই, ঘৃণা আর আঘাতে"
          ],
          highlights: [
            "Song: আমি তোকে ছুঁতে চাই (Ami Toke Chute Chai)",
            "Film: Swatta (2017)",
            "Music: Bappa Mazumder"
          ]
        },
        {
          id: "jiboner-gan-gai",
          name: "Jiboner-Gan-Gai.txt",
          path: "/Music-and-Poetry/Jiboner-Gan-Gai.txt",
          type: "file",
          category: "music",
          kind: "Music Archive",
          year: "Archival Track",
          role: "Lyricist & Collaborator",
          status: "Soundtrack Archive",
          imageUrl: "./assets/photos/jiboner-gan-gai-still.jpg",
          youtubeId: "9tAKwpuZzlM",
          youtubeUrl: "https://youtu.be/9tAKwpuZzlM?si=Dg3GED0jx3bOWDaI",
          modified: "Dec 19, 2026",
          summary: "Collaboration featuring Belal Khan & Samina Chowdhury.",
          paragraphs: [
            "\"Jiboner Gan Gai\" brings together Belal Khan and Samina Chowdhury."
          ],
          highlights: [
            "Artists: Belal Khan & Samina Chowdhury",
            "Category: Music Archive",
            "Direct YouTube Playback Enabled"
          ]
        },
        {
          id: "poetry-notes",
          name: "Poetry-and-Notes.txt",
          path: "/Music-and-Poetry/Poetry-and-Notes.txt",
          type: "file",
          category: "music",
          kind: "Manuscripts & Poetry",
          year: "Archive",
          role: "Writer & Poet",
          status: "Literary Archive",
          modified: "Dec 19, 2026",
          summary: "Collected poetry and foreword for Attoprotikriti (আত্মপ্রতিকৃতি).",
          paragraphs: [
            "“আত্মপ্রতিকৃতি” বইয়ের ফ্ল্যাপের লেখা — জাতীয় কবি কাজী নজরুল ইসলামের পুত্রবধূ কল্যাণী কাজী’র আশীর্বাদ বাণী :",
            "কবির ব্যক্তি হৃদয়ের অনুভূতির প্রকাশনার গতিই কবির মূল অবলম্বন। এই কথাই মনে পড়লো কল্লোলের কবিতা পাঠ করে। ক্ষুদ্র কিন্তু পূর্ণাঙ্গ ও নিটোল একটা কাব্যগ্রন্থে কবি আমাদের সামনে উপস্থিত করেছেন কিছু কবিতা, যেগুলো তাঁর হৃদয়ের প্রগাঢ় উজ্জ্বল অনুভূতির বাষ্পে ভরানো। কবিতাগুলির আন্তরিকতা অনুভব করার মত। একটা সংবেদনশীল মনের স্পর্শে লেখাগুলি অনুভূতি-গম্য হয়ে উঠেছে। আন্তরিক লেখাগুলি পাঠক-পাঠিকার হৃদয় ও মনে পৌঁছে যাবে বলে আশা রাখি।"
          ],
          highlights: [
            "কাব্যগ্রন্থ: আত্মপ্রতিকৃতি (Attoprotikriti)",
            "আশীর্বাদ বাণী: কল্যাণী কাজী"
          ]
        }
      ]
    },
    {
      id: "photos",
      name: "Photos",
      path: "/Photos",
      type: "folder",
      kind: "Folder",
      modified: "Dec 19, 2026",
      children: [
        {
          id: "kallol-portrait-photo",
          name: "Hashibur-Reza-Kallol.jpg",
          path: "/Photos/Hashibur-Reza-Kallol.jpg",
          type: "file",
          category: "document",
          kind: "Archival Portrait",
          year: "Portrait",
          role: "Hashibur Reza Kallol",
          status: "Archival Plate",
          imageUrl: "./assets/photos/kallol-portrait.jpg",
          modified: "Dec 19, 2026",
          summary: "Portrait of Bangladeshi film director, journalist, and poet Hashibur Reza Kallol.",
          paragraphs: [
            "Official portrait from Hashibur Reza Kallol's public YouTube archive (@HashiburRezaKallol0)."
          ]
        },
        {
          id: "swatta-still-photo",
          name: "Swatta-Film-Still.jpg",
          path: "/Photos/Swatta-Film-Still.jpg",
          type: "file",
          category: "film",
          kind: "Film Still",
          year: "2017",
          role: "Swatta (Director: Hashibur Reza Kallol)",
          status: "Archival Plate",
          imageUrl: "./assets/photos/swatta-still.jpg",
          modified: "Dec 19, 2026",
          summary: "Archival still from the 2017 feature film Swatta.",
          paragraphs: [
            "Archival frame from Swatta (2017), directed by Hashibur Reza Kallol."
          ]
        },
        {
          id: "andho-nirangam-still-photo",
          name: "Andho-Nirangam-Still.jpg",
          path: "/Photos/Andho-Nirangam-Still.jpg",
          type: "file",
          category: "film",
          kind: "Film Still",
          year: "2011",
          role: "Andho Nirangam (Director: Hashibur Reza Kallol)",
          status: "Archival Plate",
          imageUrl: "./assets/photos/andho-nirangam-still.jpg",
          modified: "Dec 19, 2026",
          summary: "Archival still from the 2011 docu-fiction Andho Nirangam.",
          paragraphs: [
            "Archival frame from Andho Nirangam (2011), written and directed by Hashibur Reza Kallol."
          ]
        },
        {
          id: "ami-toke-chai-still-photo",
          name: "Ami-Toke-Chai-Still.jpg",
          path: "/Photos/Ami-Toke-Chai-Still.jpg",
          type: "file",
          category: "music",
          kind: "Music Video Still",
          year: "2017",
          role: "Swatta Soundtrack",
          status: "Archival Plate",
          imageUrl: "./assets/photos/ami-toke-chai-still.jpg",
          modified: "Dec 19, 2026",
          summary: "Archival still from Ami Toke Chai (Swatta soundtrack).",
          paragraphs: [
            "Archival frame from Ami Toke Chai, composed by Bappa Mazumder for Swatta (2017)."
          ]
        }
      ]
    },
    {
      id: "links",
      name: "Links",
      path: "/Links",
      type: "folder",
      kind: "Folder",
      modified: "Dec 19, 2026",
      children: [
        {
          id: "socials",
          name: "Socials.txt",
          path: "/Links/Socials.txt",
          type: "file",
          category: "link",
          kind: "Official Links & Press",
          year: "2026",
          role: "Official Profiles & Channels",
          status: "Active",
          modified: "Dec 19, 2026",
          summary: "Official Facebook, Instagram, YouTube, and Press links.",
          paragraphs: [
            "Official social media channels and film pages for Hashibur Reza Kallol."
          ],
          highlights: [
            "Facebook Page: facebook.com/sattathefilm",
            "Facebook Profile: facebook.com/hashiburreza.kallol",
            "Instagram: instagram.com/hashiburrezakallol/",
            "YouTube: youtube.com/@HashiburRezaKallol0"
          ],
          externalLinks: [
            { label: "Facebook Page (Swatta)", url: "https://www.facebook.com/sattathefilm" },
            { label: "Facebook Profile", url: "https://www.facebook.com/hashiburreza.kallol" },
            { label: "Instagram", url: "https://www.instagram.com/hashiburrezakallol/" },
            { label: "YouTube Channel", url: "https://www.youtube.com/@HashiburRezaKallol0" }
          ]
        }
      ]
    }
  ]
};

function cloneDeep(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function loadVfs() {
  try {
    const raw = localStorage.getItem(VFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.path === "/" && Array.isArray(parsed.children)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to default VFS if localStorage is unavailable or malformed
  }
  return cloneDeep(DEFAULT_VFS_ROOT);
}

export let VFS_ROOT = loadVfs();

export function saveVfs(nextRoot = VFS_ROOT) {
  VFS_ROOT = nextRoot;
  try {
    localStorage.setItem(VFS_STORAGE_KEY, JSON.stringify(VFS_ROOT));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetVfs() {
  VFS_ROOT = cloneDeep(DEFAULT_VFS_ROOT);
  try {
    localStorage.removeItem(VFS_STORAGE_KEY);
  } catch {
    // Ignore
  }
  return VFS_ROOT;
}

export function exportVfsJson() {
  return JSON.stringify(VFS_ROOT, null, 2);
}

export function importVfsJson(jsonString) {
  const parsed = JSON.parse(jsonString);
  if (!parsed || parsed.path !== "/" || !Array.isArray(parsed.children)) {
    throw new Error("Invalid VFS JSON structure.");
  }
  saveVfs(parsed);
  return VFS_ROOT;
}

export function createFolder(parentPath = "/", desiredName = "Untitled Folder") {
  const parent = getNodeByPath(parentPath);
  if (!parent || parent.type !== "folder") {
    throw new Error(`Target folder not found: ${parentPath}`);
  }
  if (!Array.isArray(parent.children)) parent.children = [];

  const base = (desiredName || "Untitled Folder").trim() || "Untitled Folder";
  const existingNames = new Set(parent.children.map((c) => c.name.toLowerCase()));
  let finalName = base;
  let counter = 2;
  while (existingNames.has(finalName.toLowerCase())) {
    finalName = `${base} ${counter}`;
    counter += 1;
  }

  const newPath = parent.path === "/" ? `/${finalName}` : `${parent.path}/${finalName}`;
  const folderNode = {
    id: `${finalName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
    name: finalName,
    path: newPath,
    type: "folder",
    kind: "Folder",
    modified: "Dec 19, 2026",
    notes: "",
    tags: [],
    children: []
  };

  parent.children.push(folderNode);
  saveVfs(VFS_ROOT);
  return folderNode;
}

export function updateNodeMeta(path, { notes, tags }) {
  const node = getNodeByPath(path);
  if (!node) return null;
  if (typeof notes === "string") node.notes = notes;
  if (Array.isArray(tags)) node.tags = tags;
  saveVfs(VFS_ROOT);
  return node;
}

export function upsertVfsFile(folderPath, fileData) {
  const folder = getNodeByPath(folderPath);
  if (!folder || folder.type !== "folder") {
    throw new Error(`Target folder not found: ${folderPath}`);
  }
  const cleanName = fileData.name.trim();
  const targetPath = folderPath === "/" ? `/${cleanName}` : `${folderPath}/${cleanName}`;
  const existingIdx = folder.children.findIndex((c) => c.path === targetPath || c.id === fileData.id);
  const nextNode = {
    id: fileData.id || cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name: cleanName,
    path: targetPath,
    type: "file",
    category: fileData.category || "document",
    kind: fileData.kind || "Archival Document",
    year: fileData.year || "2026",
    role: fileData.role || "Creator",
    status: fileData.status || "Published",
    youtubeId: fileData.youtubeId || "",
    youtubeUrl: fileData.youtubeUrl || "",
    imageUrl: fileData.imageUrl || "",
    modified: "Dec 19, 2026",
    summary: fileData.summary || "",
    paragraphs: fileData.paragraphs || [],
    stanzas: fileData.stanzas || [],
    highlights: fileData.highlights || []
  };

  if (existingIdx >= 0) {
    folder.children[existingIdx] = { ...folder.children[existingIdx], ...nextNode };
  } else {
    folder.children.push(nextNode);
  }
  saveVfs(VFS_ROOT);
  return nextNode;
}

export const SAFARI_BOOKMARKS = [
  {
    title: "Swatta (2017) — Feature Film",
    category: "Cinema & Awards",
    description: "Romantic tragedy starring Shakib Khan and Paoli Dam; Bachsas Award winner for Best Director.",
    url: "https://youtu.be/TFcPm0EEQnI?si=isVPVEh05eAHbuh7",
    vfsPath: "/Films/Swatta.md"
  },
  {
    title: "Andho Nirangam (2011) — Docu-Fiction",
    category: "Cinema & Philosophy",
    description: "Written and directed by Hashibur Reza Kallol exploring modern Bauls and Lalon Shah's philosophy.",
    url: "https://youtu.be/OwuZB4M2TtQ?si=-6U71g6sEFetfG5u",
    vfsPath: "/Films/Andho-Nirangam.md"
  },
  {
    title: "Ami Toke Chute Chai — Swatta Soundtrack",
    category: "Music & Lyrics",
    description: "Music by Bappa Mazumder (Samina Chowdhury & Bappa Mazumder); playable directly in Preview.",
    url: "https://youtu.be/eBgK7dYcjVo?si=lny8hKbGcKEpmeiC",
    vfsPath: "/Music-and-Poetry/Ami-Toke-Chai.txt"
  },
  {
    title: "Jiboner Gan Gai — Belal Khan & Samina Chowdhury",
    category: "Music Archive",
    description: "Playable directly in Preview & Music Archive.",
    url: "https://youtu.be/9tAKwpuZzlM?si=Dg3GED0jx3bOWDaI",
    vfsPath: "/Music-and-Poetry/Jiboner-Gan-Gai.txt"
  },
  {
    title: "Facebook Page — Swatta The Film",
    category: "Official Socials",
    description: "Official Facebook page for Swatta.",
    url: "https://www.facebook.com/sattathefilm",
    vfsPath: "/Links/Socials.txt"
  },
  {
    title: "Facebook Profile — Hashibur Reza Kallol",
    category: "Official Socials",
    description: "Official Facebook profile.",
    url: "https://www.facebook.com/hashiburreza.kallol",
    vfsPath: "/Links/Socials.txt"
  },
  {
    title: "Instagram — @hashiburrezakallol",
    category: "Official Socials",
    description: "Official Instagram profile.",
    url: "https://www.instagram.com/hashiburrezakallol/",
    vfsPath: "/Links/Socials.txt"
  },
  {
    title: "YouTube — @HashiburRezaKallol0",
    category: "Official Channel",
    description: "Official YouTube channel.",
    url: "https://www.youtube.com/@HashiburRezaKallol0",
    vfsPath: "/Links/Socials.txt"
  }
];

export function getIconForNode(node) {
  if (!node) return "./assets/icons/document.svg";
  if (node.type === "folder") return "./assets/icons/folder.svg";
  switch (node.category) {
    case "film":
      return "./assets/icons/film.svg";
    case "music":
      return "./assets/icons/music.svg";
    case "link":
      return "./assets/icons/link.svg";
    default:
      return "./assets/icons/document.svg";
  }
}

export function getNodeByPath(path) {
  if (!path || path === "/") return VFS_ROOT;
  const segments = path.split("/").filter(Boolean);
  let current = VFS_ROOT;
  for (const segment of segments) {
    if (!current.children) return null;
    const next = current.children.find((child) => child.name === segment);
    if (!next) return null;
    current = next;
  }
  return current;
}

export function listDirectory(path) {
  const node = getNodeByPath(path);
  if (!node || node.type !== "folder") return [];
  return node.children || [];
}

export function getAllNodes(node = VFS_ROOT, acc = []) {
  if (node.path !== "/") {
    acc.push(node);
  }
  if (node.children) {
    for (const child of node.children) {
      getAllNodes(child, acc);
    }
  }
  return acc;
}

export function searchVfs(query) {
  const q = (query || "").trim().toLowerCase();
  if (!q) return [];
  return getAllNodes().filter((node) => {
    const haystack = [
      node.name,
      node.kind,
      node.role,
      node.year,
      node.summary,
      ...(node.paragraphs || []),
      ...(node.stanzas || []),
      ...(node.highlights || [])
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}
