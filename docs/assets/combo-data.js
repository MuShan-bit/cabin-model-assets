const pad = (n) => String(n).padStart(3, "0");
const range = (start, end) => Array.from({ length: end - start + 1 }, (_, i) => "E" + pad(start + i));

export const COMBOS = [
  {
    id: "bed",
    name: "Complete bed",
    name_zh: "完整的床",
    intro: "Frame, mattress, duvet and the under-bed light strip.",
    intro_zh: "床架、床垫、被褥与床底灯带。",
    assets: ["E017", "E018", "E019", "E020", "E021", "E052"],
    cover: "E018",
    image: "media/assemblies/bed.webp"
  },
  {
    id: "bookshelf",
    name: "Complete bookshelf",
    name_zh: "完整的书架",
    intro: "Bookcase, plant, books, boxes and the bay lights.",
    intro_zh: "书柜、盆栽、书、收纳盒与层板灯带。",
    assets: ["E023", "E039", "E040", "E043", "E044", "E045", "E046", "E048", "E049", "E050", "E051"].concat(range(57, 77)),
    cover: "E023",
    image: "media/assemblies/bookshelf.webp"
  },
  {
    id: "chair",
    name: "Gaming chair",
    name_zh: "电竞椅",
    intro: "A gaming chair on casters.",
    intro_zh: "一把带滚轮的电竞椅。",
    assets: ["E025"],
    cover: "E025",
    image: "media/assemblies/chair.webp"
  },
  {
    id: "print",
    name: "Wall art",
    name_zh: "完整的壁画",
    intro: "A framed sunset print.",
    intro_zh: "带框的夕阳城市挂画。",
    assets: ["E034"],
    cover: "E034",
    image: "media/assemblies/print.webp"
  },
  {
    id: "window",
    name: "Complete window",
    name_zh: "完整的窗",
    intro: "Frame, panes, sill, city view and operable blinds.",
    intro_zh: "窗框、玻璃、窗台、城市景色与可开合的百叶帘。",
    assets: ["E006", "E007", "E008", "E009", "E010", "E011"],
    cover: "E006",
    image: "media/assemblies/window.webp"
  },
  {
    id: "pegboard",
    name: "Pegboard",
    name_zh: "洞洞板",
    intro: "Pegboard and the headphones hanging on it.",
    intro_zh: "洞洞板，以及挂在上面的耳机。",
    assets: ["E035", "E036"],
    cover: "E035",
    image: "media/assemblies/pegboard.webp"
  },
  {
    id: "desk",
    name: "Desk setup",
    name_zh: "桌子",
    intro: "Desk, monitor, tower, keyboard, mouse, mat, lamp, mug and a small plant.",
    intro_zh: "书桌、显示器、主机、键鼠、桌垫、台灯、杯子与桌面小植物。",
    assets: ["E024", "E027", "E028", "E029", "E030", "E031", "E032", "E033", "E041", "E042"],
    cover: "E024",
    image: "media/assemblies/desk.webp"
  },
  {
    id: "door",
    name: "Door",
    name_zh: "门",
    intro: "Casing, door leaf and handle.",
    intro_zh: "门框、门板与把手。",
    assets: ["E012", "E013", "E014"],
    cover: "E013",
    image: "media/assemblies/door.webp"
  },
  {
    id: "shelf",
    name: "Bedside shelf",
    name_zh: "床上的小书台",
    intro: "A shelf above the bed with books, a plant and a light.",
    intro_zh: "床头搁板、书、绿植与搁板灯。",
    assets: ["E016", "E037", "E038", "E047", "E053", "E054", "E055", "E056"],
    cover: "E016",
    image: "media/assemblies/shelf.webp"
  },
  {
    id: "clock",
    name: "Alarm clock",
    name_zh: "闹钟",
    intro: "A desktop digital clock.",
    intro_zh: "桌面电子闹钟。",
    assets: ["E026"],
    cover: "E026",
    image: "media/assemblies/clock.webp"
  },
  {
    id: "rug",
    name: "Rug",
    name_zh: "地毯",
    intro: "A grey-violet patterned rug.",
    intro_zh: "灰紫色花纹地毯。",
    assets: ["E022"],
    cover: "E022",
    image: "media/assemblies/rug.webp"
  },
  {
    id: "shell",
    name: "Cabin shell",
    name_zh: "小屋外壳",
    intro: "Two walls, skirting, floor and plinth.",
    intro_zh: "两面墙、踢脚线、地板与底座。",
    assets: ["E001", "E002", "E003", "E004", "E005", "E015"],
    cover: "E002",
    image: "media/assemblies/shell.webp"
  }
];

export const COMBOS_BY_ID = new Map(COMBOS.map((combo) => [combo.id, combo]));

export const SWAP_GROUPS = {
  books: range(53, 77),
  foliage: ["E037", "E039", "E041"],
  planter: ["E038", "E040", "E042"],
  storage: ["E043", "E044"],
  folder: ["E045", "E046"]
};

const swapGroupByAsset = new Map();
for (const [group, assets] of Object.entries(SWAP_GROUPS)) {
  for (const id of assets) swapGroupByAsset.set(id, group);
}

export function swapGroupFor(assetId) {
  return swapGroupByAsset.get(assetId) || null;
}

export function swapCandidates(assetId) {
  const group = swapGroupFor(assetId);
  return group ? SWAP_GROUPS[group] : [];
}
