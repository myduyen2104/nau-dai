export type Category =
  | "Rau củ"
  | "Trái cây"
  | "Thịt"
  | "Hải sản"
  | "Trứng"
  | "Sữa"
  | "Tinh bột"
  | "Đậu & hạt"
  | "Gia vị"
  | "Khác";
export type Ingredient = {
  id: string;
  name: string;
  aliases: string[];
  category: Category;
  emoji: string;
  parentId?: string;
  vegan?: boolean;
  containsMeat?: boolean;
  containsSeafood?: boolean;
  requiresDefrost?: boolean;
  defaultUnit?: string;
  commonUnits?: string[];
};
// Wikimedia Commons' Special:FilePath endpoint selects a matching real photo
// from the ingredient name; callers retain the existing emoji as a fallback.
export const ingredientImage = (name: string) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(name)}?width=160`;
export const ingredients: Ingredient[] = [
{ id: 'bell-pepper', name: 'Ớt chuông', aliases: ["ớt ngọt", "bell pepper"], category: 'Rau củ', emoji: '🫑' },
  { id: 'broccoli', name: 'Bông cải xanh', aliases: ["súp lơ xanh", "broccoli"], category: 'Rau củ', emoji: '🥦' },
  { id: 'cauliflower', name: 'Súp lơ trắng', aliases: ["bông cải trắng", "cauliflower"], category: 'Rau củ', emoji: '🥦' },
  { id: 'bok-choy', name: 'Cải thìa', aliases: ["bok choy"], category: 'Rau củ', emoji: '🥬' },
  { id: 'water-spinach', name: 'Rau muống', aliases: ["water spinach"], category: 'Rau củ', emoji: '🥬' },
  { id: 'rau-lan', name: 'Rau lan', aliases: ["rau lan"], category: 'Rau củ', emoji: '🌿' },
  { id: 'kale', name: 'Cải xoăn', aliases: ["kale"], category: 'Rau củ', emoji: '🥬' },
  { id: 'lettuce', name: 'Xà lách', aliases: ["rau xà lách", "lettuce"], category: 'Rau củ', emoji: '🥬' },
  { id: 'celery', name: 'Cần tây', aliases: ["celery"], category: 'Rau củ', emoji: '🌿' },
  { id: 'ginger', name: 'Gừng', aliases: ["ginger"], category: 'Gia vị', emoji: '🫚' },
  { id: 'lemongrass', name: 'Sả', aliases: ["lemongrass"], category: 'Gia vị', emoji: '🌾' },
  { id: 'cilantro', name: 'Ngò rí', aliases: ["rau mùi", "cilantro", "coriander"], category: 'Rau củ', emoji: '🌿' },
  { id: 'basil', name: 'Rau húng', aliases: ["húng quế", "basil"], category: 'Rau củ', emoji: '🌱' },
  { id: 'mint', name: 'Bạc hà', aliases: ["mint"], category: 'Rau củ', emoji: '🌿' },
  { id: 'eggplant', name: 'Cà tím', aliases: ["aubergine", "eggplant"], category: 'Rau củ', emoji: '🍆' },
  { id: 'zucchini', name: 'Bí ngòi', aliases: ["zucchini"], category: 'Rau củ', emoji: '🥒' },
  { id: 'chayote', name: 'Su su', aliases: ["chayote"], category: 'Rau củ', emoji: '🥒' },
  { id: 'radish', name: 'Củ cải trắng', aliases: ["daikon", "radish"], category: 'Rau củ', emoji: '🥕' },
  { id: 'lotus-root', name: 'Ngó sen', aliases: ["củ sen", "lotus root"], category: 'Rau củ', emoji: '🪷' },
  { id: 'green-beans', name: 'Đậu que', aliases: ["đậu cô ve", "green beans"], category: 'Rau củ', emoji: '🫛' },
  { id: 'snow-peas', name: 'Đậu Hà Lan', aliases: ["đậu hà lan", "peas"], category: 'Rau củ', emoji: '🫛' },
  { id: 'asparagus', name: 'Măng tây', aliases: ["asparagus"], category: 'Rau củ', emoji: '🌱' },
  { id: 'bamboo-shoot', name: 'Măng', aliases: ["bamboo shoot"], category: 'Rau củ', emoji: '🎋' },
  { id: 'bitter-melon', name: 'Khổ qua', aliases: ["mướp đắng", "bitter melon"], category: 'Rau củ', emoji: '🥒' },
  { id: 'luffa', name: 'Mướp', aliases: ["luffa"], category: 'Rau củ', emoji: '🥒' },
  { id: 'bottle-gourd', name: 'Bầu', aliases: ["bầu sao", "bầu non", "bottle gourd"], category: 'Rau củ', emoji: '🥒' },
  { id: 'winter-melon', name: 'Bí đao', aliases: ["winter melon"], category: 'Rau củ', emoji: '🍈' },
  { id: 'okra', name: 'Đậu bắp', aliases: ["okra"], category: 'Rau củ', emoji: '🌱' },
  { id: 'taro', name: 'Khoai môn', aliases: ["taro"], category: 'Rau củ', emoji: '🍠' },
  { id: 'purple-yam', name: 'Khoai mỡ', aliases: ["khoai tím", "purple yam", "ube"], category: 'Rau củ', emoji: '🍠' },
  { id: 'ginger-root', name: 'Củ nghệ', aliases: ["nghệ", "turmeric"], category: 'Gia vị', emoji: '🫚' },
  { id: 'beef-brisket', name: 'Nạm bò', aliases: ["beef brisket"], category: 'Thịt', emoji: '🥩', parentId: 'beef' },
  { id: 'beef-sirloin', name: 'Thăn bò', aliases: ["beef sirloin"], category: 'Thịt', emoji: '🥩', parentId: 'beef' },
  { id: 'beef-bones', name: 'Xương bò', aliases: ["beef bones"], category: 'Thịt', emoji: '🦴', parentId: 'beef' },
  { id: 'apple', name: 'Táo', aliases: ["apple"], category: 'Trái cây', emoji: '🍎' },
  { id: 'orange', name: 'Cam', aliases: ["orange"], category: 'Trái cây', emoji: '🍊' },
  { id: 'mango', name: 'Xoài', aliases: ["mango"], category: 'Trái cây', emoji: '🥭' },
{ id: 'pineapple', name: 'Thơm', aliases: ["dứa", "khóm", "pineapple"], category: 'Trái cây', emoji: '🍍' },
  { id: 'avocado', name: 'Bơ trái', aliases: ["avocado"], category: 'Trái cây', emoji: '🥑' },
  { id: 'papaya', name: 'Đu đủ', aliases: ["papaya"], category: 'Trái cây', emoji: '🥭' },
  { id: 'watermelon', name: 'Dưa hấu', aliases: ["watermelon"], category: 'Trái cây', emoji: '🍉' },
  { id: 'grape', name: 'Nho', aliases: ["grape"], category: 'Trái cây', emoji: '🍇' },
  { id: 'strawberry', name: 'Dâu tây', aliases: ["strawberry"], category: 'Trái cây', emoji: '🍓' },
  { id: 'pear', name: 'Lê', aliases: ["pear"], category: 'Trái cây', emoji: '🍐' },
  { id: 'leek', name: 'Tỏi tây', aliases: ["leek"], category: 'Rau củ', emoji: '🥬' },
  { id: 'pork-belly', name: 'Ba chỉ heo', aliases: ["thịt ba chỉ", "pork belly", "pork belly sliced"], category: 'Thịt', emoji: '🥓', parentId: 'pork' },
  { id: 'ground-pork', name: 'Thịt heo xay', aliases: ["thịt băm", "ground pork", "pork mince"], category: 'Thịt', emoji: '🥩', parentId: 'pork' },
  { id: 'pork-liver', name: 'Gan heo', aliases: ["gan lợn", "pork liver"], category: 'Thịt', emoji: '🥩', containsMeat: true, vegan: false },
  { id: 'sausage', name: 'Xúc xích', aliases: ["sausage"], category: 'Thịt', emoji: '🌭' },
  { id: 'bacon', name: 'Thịt xông khói', aliases: ["bacon"], category: 'Thịt', emoji: '🥓' },
  { id: 'duck', name: 'Thịt vịt', aliases: ["duck"], category: 'Thịt', emoji: '🦆' },
  { id: 'frozen-fried-chicken', name: 'Gà rán đông lạnh', aliases: ["gà rán", "frozen fried chicken"], category: 'Thịt', emoji: '🍗', containsMeat: true },
  { id: 'nem-chua-ran', name: 'Nem chua rán', aliases: ["nem chua ran"], category: 'Thịt', emoji: '🍖', containsMeat: true },
  { id: 'roast-duck', name: 'Vịt quay', aliases: ["vịt quay Bắc Kinh", "duck roast", "roast duck"], category: 'Thịt', emoji: '🦆', containsMeat: true },
  { id: 'pha-lau', name: 'Phá lấu', aliases: ["phá lấu bò", "phá lấu heo", "pha lau", "stewed offal"], category: 'Thịt', emoji: '🍲', containsMeat: true },
  { id: 'chicken-wing', name: 'Cánh gà', aliases: ["chicken wing"], category: 'Thịt', emoji: '🍗', parentId: 'chicken' },
  { id: 'salmon', name: 'Cá hồi', aliases: ["salmon"], category: 'Hải sản', emoji: '🐟' },
  { id: 'tuna', name: 'Cá ngừ', aliases: ["tuna"], category: 'Hải sản', emoji: '🐟' },
  { id: 'squid', name: 'Mực', aliases: ["squid", "calamari"], category: 'Hải sản', emoji: '🦑' },
  { id: 'crab', name: 'Cua', aliases: ["crab"], category: 'Hải sản', emoji: '🦀' },
  { id: 'clams', name: 'Nghêu', aliases: ["ngao", "clams"], category: 'Hải sản', emoji: '🐚' },
  { id: 'fish-cake', name: 'Chả cá', aliases: ["fish cake"], category: 'Hải sản', emoji: '🍥' },
  { id: 'quail', name: 'Chim cút', aliases: ["quail"], category: 'Thịt', emoji: '🍗' },
  { id: 'duck-egg', name: 'Trứng vịt', aliases: ["duck egg"], category: 'Trứng', emoji: '🥚' },
  { id: 'cream-cheese', name: 'Phô mai kem', aliases: ["cream cheese"], category: 'Sữa', emoji: '🧀' },
  { id: 'cheese', name: 'Phô mai', aliases: ["cheese"], category: 'Sữa', emoji: '🧀' },
  { id: 'condensed-milk', name: 'Sữa đặc', aliases: ["condensed milk"], category: 'Sữa', emoji: '🥛' },
  { id: 'cream', name: 'Kem tươi', aliases: ["heavy cream"], category: 'Sữa', emoji: '🥛' },
  { id: 'vermicelli', name: 'Bún tươi', aliases: ["bún", "rice vermicelli"], category: 'Tinh bột', emoji: '🍜' },
  { id: 'pho-noodle', name: 'Bánh phở', aliases: ["phở", "pho noodles", "flat rice noodles"], category: 'Tinh bột', emoji: '🍜' },
  { id: 'hu-tieu', name: 'Hủ tiếu', aliases: ["sợi hủ tiếu", "hu tieu"], category: 'Tinh bột', emoji: '🍜' },
  { id: 'fresh-noodle', name: 'Mì tươi', aliases: ["fresh noodles"], category: 'Tinh bột', emoji: '🍜' },
  { id: 'rice-paper', name: 'Bánh tráng', aliases: ["rice paper"], category: 'Tinh bột', emoji: '🫓' },
  { id: 'sticky-rice', name: 'Gạo nếp', aliases: ["nếp", "sticky rice"], category: 'Tinh bột', emoji: '🍚' },
  { id: 'flour', name: 'Bột mì', aliases: ["flour"], category: 'Tinh bột', emoji: '🌾' },
  { id: 'rice-flour', name: 'Bột gạo', aliases: ["rice flour"], category: 'Tinh bột', emoji: '🌾' },
  { id: 'cornstarch', name: 'Bột bắp', aliases: ["corn starch"], category: 'Tinh bột', emoji: '🌽' },
  { id: 'lentils', name: 'Đậu lăng', aliases: ["lentils"], category: 'Đậu & hạt', emoji: '🫘' },
  { id: 'mung-beans', name: 'Đậu xanh', aliases: ["mung beans"], category: 'Đậu & hạt', emoji: '🫘' },
  { id: 'black-beans', name: 'Đậu đen', aliases: ["black beans"], category: 'Đậu & hạt', emoji: '🫘' },
  { id: 'cashew', name: 'Hạt điều', aliases: ["cashew"], category: 'Đậu & hạt', emoji: '🥜' },
  { id: 'sesame', name: 'Mè', aliases: ["vừng", "sesame"], category: 'Đậu & hạt', emoji: '🌰' },
  { id: 'curry-powder', name: 'Bột cà ri', aliases: ["curry powder"], category: 'Gia vị', emoji: '🫙' },
  { id: 'five-spice', name: 'Ngũ vị hương', aliases: ["five spice"], category: 'Gia vị', emoji: '🫙' },
  { id: 'vinegar', name: 'Giấm', aliases: ["vinegar"], category: 'Gia vị', emoji: '🫙' },
  { id: 'rice-vinegar', name: 'Giấm gạo', aliases: ["rice vinegar"], category: 'Gia vị', emoji: '🫙', parentId: 'vinegar' },
  { id: 'annatto-oil', name: 'Dầu màu điều', aliases: ["dầu điều", "annatto oil"], category: 'Gia vị', emoji: '🫙' },
  { id: 'mak-khen', name: 'Mắc khén', aliases: ["mac khen"], category: 'Gia vị', emoji: '🌰' },
  { id: 'doi-seed', name: 'Hạt dổi', aliases: ["doi seed"], category: 'Gia vị', emoji: '🌰' },
  { id: 'fermented-shrimp-paste', name: 'Mắm ruốc', aliases: ["mam ruoc", "fermented shrimp paste"], category: 'Gia vị', emoji: '🫙', containsSeafood: true, vegan: false },
  { id: 'fermented-bean-paste', name: 'Tương đậu', aliases: ["tương Huế", "fermented bean paste"], category: 'Gia vị', emoji: '🫙' },
  { id: 'rice-paddy-herb', name: 'Rau răm', aliases: ["rau ram", "Vietnamese coriander"], category: 'Rau củ', emoji: '🌿' },
  { id: 'beef-jerky', name: 'Khô bò', aliases: ["beef jerky"], category: 'Thịt', emoji: '🥩', containsMeat: true, vegan: false },
  { id: 'shrimp-salt', name: 'Muối tôm Tây Ninh', aliases: ["muối tôm", "shrimp salt"], category: 'Gia vị', emoji: '🧂', containsSeafood: true, vegan: false },
  { id: 'salted-egg-yolk', name: 'Lòng đỏ trứng vịt muối', aliases: ["lòng đỏ trứng muối", "salted egg yolk"], category: 'Trứng', emoji: '🥚', vegan: false },
  { id: 'curry-leaf', name: 'Lá cà ri', aliases: ["curry leaves"], category: 'Gia vị', emoji: '🌿' },
  { id: 'honey', name: 'Mật ong', aliases: ["honey"], category: 'Gia vị', emoji: '🍯', vegan: false },
  { id: 'mayonnaise', name: 'Mayonnaise', aliases: ["sốt mayonnaise", "mayo"], category: 'Gia vị', emoji: '🫙', vegan: false },
  { id: 'ketchup', name: 'Tương cà', aliases: ["ketchup"], category: 'Gia vị', emoji: '🫙' },
  { id: 'chili-sauce', name: 'Tương ớt', aliases: ["chili sauce"], category: 'Gia vị', emoji: '🌶️' },
  { id: 'hoisin-sauce', name: 'Tương đen (hoisin)', aliases: ["hoisin sauce", "tương đen"], category: 'Gia vị', emoji: '🫙' },
  { id: 'stock-cube', name: 'Hạt nêm', aliases: ["viên súp", "bouillon cube", "hạt nêm Knorr", "hạt nêm Aji-ngon", "bột nêm rau củ"], category: 'Gia vị', emoji: '🧊', vegan: false, containsMeat: true },
  { id: 'cooking-wine', name: 'Rượu nấu ăn', aliases: ["cooking wine"], category: 'Gia vị', emoji: '🍶' },
  { id: 'malt-syrup', name: 'Mạch nha', aliases: ["maltose syrup", "malt syrup"], category: 'Gia vị', emoji: '🍯' },
  { id: 'tamarind', name: 'Me', aliases: ["tamarind"], category: 'Gia vị', emoji: '🫘' },
  { id: 'dried-shrimp', name: 'Tôm khô', aliases: ["dried shrimp"], category: 'Hải sản', emoji: '🦐' },
  { id: 'dried-mushroom', name: 'Nấm khô', aliases: ["nấm hương", "shiitake"], category: 'Rau củ', emoji: '🍄' },
  { id: 'kimchi', name: 'Kim chi', aliases: ["kimchi"], category: 'Khác', emoji: '🥬' },
  { id: 'tofu-skin', name: 'Tàu hũ ky', aliases: ["váng đậu", "tofu skin"], category: 'Đậu & hạt', emoji: '🫘' },
  { id: 'fermented-tofu', name: 'Chao trắng', aliases: ["chao", "fermented tofu"], category: 'Gia vị', emoji: '🫙' },
  { id: 'peanut-butter', name: 'Bơ đậu phộng', aliases: ["peanut butter", "bơ lạc"], category: 'Đậu & hạt', emoji: '🥜' },
  { id: 'frozen-vegetables', name: 'Rau củ đông lạnh', aliases: ["frozen vegetables"], category: 'Rau củ', emoji: '🥦' },
  { id: 'water', name: 'Nước lọc', aliases: ["water"], category: 'Khác', emoji: '💧' },
  { id: 'coconut-water', name: 'Nước dừa tươi', aliases: ["coconut water"], category: 'Khác', emoji: '🥥' },

  {
    id: "carrot",
    name: "Cà rốt",
    aliases: ["carrot"],
    category: "Rau củ",
    emoji: "🥕",
  },
  {
    id: "bean-sprout",
    name: "Giá đỗ",
    aliases: ["giá", "bean sprouts", "mung bean sprouts"],
    category: "Rau củ",
    emoji: "🌱",
  },
  {
    id: "tomato",
    name: "Cà chua",
    aliases: ["tomato"],
    category: "Rau củ",
    emoji: "🍅",
    defaultUnit: "quả",
  },
  {
    id: "onion",
    name: "Hành tây",
    aliases: ["onion"],
    category: "Rau củ",
    emoji: "🧅",
  },
  {
    id: "garlic",
    name: "Tỏi",
    aliases: ["garlic"],
    category: "Gia vị",
    emoji: "🧄",
  },
  {
    id: "scallion",
    name: "Hành lá",
    aliases: ["green onion", "spring onion"],
    category: "Rau củ",
    emoji: "🌿",
  },
  {
    id: "shallot",
    name: "Hành tím",
    aliases: ["shallot"],
    category: "Rau củ",
    emoji: "🧅",
  },
  {
    id: "cabbage",
    name: "Bắp cải",
    aliases: ["cabbage"],
    category: "Rau củ",
    emoji: "🥬",
  },
  {
    id: "spinach",
    name: "Rau cải",
    aliases: ["spinach", "greens"],
    category: "Rau củ",
    emoji: "🥬",
  },
  {
    id: "mushroom",
    name: "Nấm",
    aliases: ["mushroom"],
    category: "Rau củ",
    emoji: "🍄",
  },
  {
    id: "potato",
    name: "Khoai tây",
    aliases: ["potato"],
    category: "Rau củ",
    emoji: "🥔",
  },
  {
    id: "cucumber",
    name: "Dưa leo",
    aliases: ["dưa chuột", "cucumber"],
    category: "Rau củ",
    emoji: "🥒",
  },
  {
    id: "banana",
    name: "Chuối",
    aliases: ["banana"],
    category: "Trái cây",
    emoji: "🍌",
  },
  {
    id: "chicken",
    name: "Thịt gà",
    aliases: ["gà", "chicken"],
    category: "Thịt",
    emoji: "🍗",
  },
  {
    id: "pork",
    name: "Thịt heo",
    aliases: ["thịt lợn", "pork"],
    category: "Thịt",
    emoji: "🥩",
    defaultUnit: "g",
  },
  {
    id: "beef",
    name: "Thịt bò",
    aliases: ["beef"],
    category: "Thịt",
    emoji: "🥩",
  },
  {
    id: "shrimp",
    name: "Tôm",
    aliases: ["shrimp", "prawn"],
    category: "Hải sản",
    emoji: "🦐",
  },
  {
    id: "fish",
    name: "Cá",
    aliases: ["fish"],
    category: "Hải sản",
    emoji: "🐟",
  },
  {
    id: "egg",
    name: "Trứng gà",
    aliases: ["trứng", "egg", "eggs"],
    category: "Trứng",
    emoji: "🥚",
    defaultUnit: "quả",
  },
  {
    id: "quail-egg",
    name: "Trứng cút",
    aliases: ["quail eggs"],
    category: "Trứng",
    emoji: "🥚",
  },
  {
    id: "fish-ball",
    name: "Cá viên chiên",
    aliases: ["cá viên", "fish balls"],
    category: "Hải sản",
    emoji: "🍢",
    containsSeafood: true,
  },
  {
    id: "ha-cao",
    name: "Há cảo",
    aliases: ["há cảo", "dumplings"],
    category: "Hải sản",
    emoji: "🥟",
    containsSeafood: true,
  },
  {
    id: "cha-lua",
    name: "Chả lụa",
    aliases: ["giò lụa", "vietnamese pork sausage"],
    category: "Thịt",
    emoji: "🍖",
    containsMeat: true,
  },
  {
    id: "lap-xuong",
    name: "Lạp xưởng",
    aliases: ["lạp xường", "chinese sausage"],
    category: "Thịt",
    emoji: "🥓",
    containsMeat: true,
  },
  {
    id: "cha-gio",
    name: "Chả giò",
    aliases: ["nem rán", "spring rolls"],
    category: "Thịt",
    emoji: "🥠",
    containsMeat: true,
  },
  {
    id: "milk",
    name: "Sữa tươi",
    aliases: ["milk"],
    category: "Sữa",
    emoji: "🥛",
  },
  {
    id: "yogurt",
    name: "Sữa chua",
    aliases: ["yogurt", "yoghurt"],
    category: "Sữa",
    emoji: "🥣",
  },
  {
    id: "rice",
    name: "Cơm",
    aliases: ["gạo", "rice"],
    category: "Tinh bột",
    emoji: "🍚",
  },
  {
    id: "noodle",
    name: "Mì",
    aliases: ["mì gói", "noodles"],
    category: "Tinh bột",
    emoji: "🍜",
  },
  {
    id: "glass-noodle",
    name: "Miến dong",
    aliases: ["miến", "glass noodles", "mung bean noodles"],
    category: "Tinh bột",
    emoji: "🍜",
  },
  {
    id: "nui",
    name: "Nui",
    aliases: ["macaroni", "pasta shells"],
    category: "Tinh bột",
    emoji: "🍝",
  },
  {
    id: "bread",
    name: "Bánh mì",
    aliases: ["bread"],
    category: "Tinh bột",
    emoji: "🍞",
  },
  {
    id: "tofu",
    name: "Đậu hũ",
    aliases: ["đậu phụ", "tofu"],
    category: "Đậu & hạt",
    emoji: "🧈",
  },
  {
    id: "peanut",
    name: "Đậu phộng",
    aliases: ["lạc", "peanut"],
    category: "Đậu & hạt",
    emoji: "🥜",
  },
  {
    id: "fish-sauce",
    name: "Nước mắm",
    aliases: ["fish sauce"],
    category: "Gia vị",
    emoji: "🫙",
    vegan: false,
    containsSeafood: true,
  },
  { id: "fermented-fish-sauce", name: "Mắm nêm", aliases: ["mam nem", "fermented fish sauce"], category: "Gia vị", emoji: "🫙", containsSeafood: true },
  { id: "shrimp-paste", name: "Mắm tôm", aliases: ["mam tom", "shrimp paste"], category: "Gia vị", emoji: "🫙", containsSeafood: true },
  { id: "kumquat", name: "Tắc", aliases: ["quất", "kumquat", "calamansi"], category: "Trái cây", emoji: "🍊" },
  { id: "seasoned-salt", name: "Bột canh", aliases: ["bot canh", "seasoned salt"], category: "Gia vị", emoji: "🧂" },
  { id: "msg", name: "Mì chính", aliases: ["bột ngọt", "msg", "monosodium glutamate"], category: "Gia vị", emoji: "🧂" },
  { id: "mustard-powder", name: "Bột mù tạt", aliases: ["mù tạt bột", "mustard powder"], category: "Gia vị", emoji: "🫙" },
  {
    id: "soy-sauce",
    name: "Nước tương",
    aliases: ["xì dầu", "soy sauce"],
    category: "Gia vị",
    emoji: "🫙",
  },
  {
    id: "oil",
    name: "Dầu ăn",
    aliases: ["cooking oil"],
    category: "Gia vị",
    emoji: "🫒",
  },
  {
    id: "salt",
    name: "Muối",
    aliases: ["salt"],
    category: "Gia vị",
    emoji: "🧂",
  },
  {
    id: "sugar",
    name: "Đường",
    aliases: ["sugar"],
    category: "Gia vị",
    emoji: "🍬",
  },
  {
    id: "lime",
    name: "Chanh",
    aliases: ["lime", "lemon"],
    category: "Trái cây",
    emoji: "🍋",
  },
  {
    id: "chili",
    name: "Ớt",
    aliases: ["chili", "chilli"],
    category: "Gia vị",
    emoji: "🌶️",
  },
  {
    id: "oyster-sauce",
    name: "Dầu hào",
    aliases: ["oyster sauce"],
    category: "Gia vị",
    emoji: "🫙",
    vegan: false,
    containsSeafood: true,
  },
  {
    id: "coconut-milk",
    name: "Nước cốt dừa",
    aliases: ["coconut milk"],
    category: "Sữa",
    emoji: "🥥",
    vegan: true,
  },
  {
    id: "pumpkin",
    name: "Bí đỏ",
    aliases: ["pumpkin"],
    category: "Rau củ",
    emoji: "🎃",
  },
  {
    id: "sweet-potato",
    name: "Khoai lang",
    aliases: ["sweet potato"],
    category: "Rau củ",
    emoji: "🍠",
  },
  {
    id: "corn",
    name: "Bắp",
    aliases: ["ngô", "corn"],
    category: "Rau củ",
    emoji: "🌽",
  },
  {
    id: "oats",
    name: "Yến mạch",
    aliases: ["oats", "oatmeal"],
    category: "Tinh bột",
    emoji: "🌾",
  },
  {
    id: "butter",
    name: "Bơ lạt",
    aliases: ["butter"],
    category: "Sữa",
    emoji: "🧈",
  },
  {
    id: "pasta",
    name: "Mì Ý",
    aliases: ["pasta", "spaghetti"],
    category: "Tinh bột",
    emoji: "🍝",
  },
  { id: "rice-stick-noodle", name: "Mì chũ", aliases: ["bánh đa", "rice vermicelli sheets"], category: "Tinh bột", emoji: "🍜" },
  { id: "coconut-flakes", name: "Dừa nạo sấy", aliases: ["dried shredded coconut"], category: "Trái cây", emoji: "🥥" },
  { id: "cai-ngot", name: "Cải ngọt", aliases: ["choy sum", "yu choy"], category: "Rau củ", emoji: "🥬" },
  { id: "vegan-stock-cube", name: "Hạt nêm rau củ", aliases: ["hạt nêm chay", "vegetable stock powder"], category: "Gia vị", emoji: "🧊", vegan: true },
  { id: "vanilla", name: "Vani", aliases: ["vanilla extract", "vanilla essence"], category: "Gia vị", emoji: "🧴" },
  { id: "margarine", name: "Bơ thực vật", aliases: ["margarine"], category: "Gia vị", emoji: "🧈" },
  { id: "rock-sugar", name: "Đường phèn", aliases: ["rock sugar"], category: "Gia vị", emoji: "🧊" },
  { id: "pandan-leaf", name: "Lá dứa", aliases: ["lá nếp", "pandan leaf"], category: "Rau củ", emoji: "🌿" },
  { id: "chicken-foot", name: "Chân gà", aliases: ["chicken feet", "chicken paws"], category: "Thịt", emoji: "🍗", parentId: "chicken" },
  { id: "bbq-sauce", name: "Sốt thịt nướng", aliases: ["barbecue sauce", "bbq sauce"], category: "Gia vị", emoji: "🫙" },
  { id: "shrimp-satay", name: "Sa tế tôm", aliases: ["shrimp satay"], category: "Gia vị", emoji: "🌶️", containsSeafood: true },
  { id: "mixed-herbs", name: "Lá thơm tổng hợp", aliases: ["mixed herbs", "herbes de provence"], category: "Gia vị", emoji: "🌿" },
  { id: "dill", name: "Thì là", aliases: ["dill"], category: "Rau củ", emoji: "🌿" },
  { id: "culantro", name: "Ngò gai", aliases: ["culantro", "sawtooth coriander"], category: "Rau củ", emoji: "🌿" },
  { id: "rau-ram", name: "Rau răm", aliases: ["Vietnamese coriander", "rau ram"], category: "Rau củ", emoji: "🌿" },
  { id: "kaffir-lime-leaf", name: "Lá chanh", aliases: ["kaffir lime leaf"], category: "Gia vị", emoji: "🍃" },
  { id: "pepper", name: "Tiêu", aliases: ["black pepper", "ground pepper"], category: "Gia vị", emoji: "🧂" },
  { id: "sesame-oil", name: "Dầu mè", aliases: ["sesame oil"], category: "Gia vị", emoji: "🫒" },
  { id: "vegan-fish-sauce", name: "Nước mắm chay", aliases: ["vegetarian fish sauce"], category: "Gia vị", emoji: "🫙", vegan: true },
  { id: "chicken-immature-eggs", name: "Trứng gà non", aliases: ["trứng non", "chicken immature eggs"], category: "Trứng", emoji: "🥚" },
  { id: "scallop", name: "Sò điệp", aliases: ["cồi sò điệp", "scallop"], category: "Hải sản", emoji: "🐚", containsSeafood: true, vegan: false },
  { id: "water-chestnut", name: "Củ năng", aliases: ["mã thầy", "water chestnut"], category: "Rau củ", emoji: "🥔" },
  { id: "jicama", name: "Củ đậu", aliases: ["củ sắn", "yam bean", "jicama"], category: "Rau củ", emoji: "🥔" },
  { id: "tapioca-starch", name: "Bột năng", aliases: ["tapioca starch"], category: "Tinh bột", emoji: "🌾" },
  { id: "wheat-starch", name: "Bột tàn mì", aliases: ["wheat starch", "bột mì tinh"], category: "Tinh bột", emoji: "🌾" },
  { id: "mung-bean-starch", name: "Bột đậu xanh", aliases: ["mung bean starch"], category: "Tinh bột", emoji: "🌾" },
  { id: "glutinous-rice-flour", name: "Bột nếp", aliases: ["bột gạo nếp", "glutinous rice flour"], category: "Tinh bột", emoji: "🌾" },
  { id: "lard", name: "Mỡ heo", aliases: ["mỡ lợn", "lard"], category: "Thịt", emoji: "🥓", containsMeat: true, vegan: false },
  { id: "wonton-wrapper", name: "Vỏ hoành thánh", aliases: ["lá hoành thánh", "wonton wrappers"], category: "Tinh bột", emoji: "🥟" },
  { id: "dumpling-wrapper", name: "Vỏ sủi cảo", aliases: ["vỏ há cảo", "dumpling wrappers", "gyoza wrappers"], category: "Tinh bột", emoji: "🥟" },
  { id: "salted-turnip", name: "Củ cải muối", aliases: ["turnip preserved", "salted turnip"], category: "Rau củ", emoji: "🥕" },
  { id: "baking-powder", name: "Bột nở", aliases: ["baking powder"], category: "Gia vị", emoji: "🫙" },
  { id: "baking-soda", name: "Baking soda", aliases: ["muối nở", "baking soda"], category: "Gia vị", emoji: "🫙" },
  { id: "shaoxing-wine", name: "Rượu Thiệu Hưng", aliases: ["shaoxing wine"], category: "Gia vị", emoji: "🍶" },
  { id: "dark-soy-sauce", name: "Hắc xì dầu", aliases: ["dark soy sauce", "xì dầu đen"], category: "Gia vị", emoji: "🫙" },
  { id: "sweet-soy-sauce", name: "Xì dầu ngọt", aliases: ["sweet soy sauce"], category: "Gia vị", emoji: "🫙" },
  { id: "fried-shallot", name: "Hành phi", aliases: ["hành tím phi", "fried shallots"], category: "Gia vị", emoji: "🧅" },
  { id: "shrimp-roe", name: "Trứng tôm", aliases: ["shrimp roe"], category: "Hải sản", emoji: "🦐", containsSeafood: true, vegan: false },
  { id: "blue-pea-flower", name: "Hoa đậu biếc khô", aliases: ["butterfly pea flower"], category: "Rau củ", emoji: "🪻" },
  { id: "chili-powder", name: "Bột ớt", aliases: ["bột ớt Hàn Quốc", "chili powder"], category: "Gia vị", emoji: "🌶️" },
  { id: "pork-bones", name: "Xương heo", aliases: ["pork bones"], category: "Thịt", emoji: "🦴", containsMeat: true, vegan: false },
  { id: "chicken-bones", name: "Xương gà", aliases: ["chicken bones"], category: "Thịt", emoji: "🦴", containsMeat: true, vegan: false },
  { id: "sandworm", name: "Sá sùng khô", aliases: ["sà sùng", "dried sandworm"], category: "Hải sản", emoji: "🪱", containsSeafood: true, vegan: false },
  { id: "mustard-greens", name: "Cải ngọt", aliases: ["choy sum", "mustard greens"], category: "Rau củ", emoji: "🥬" },
  { id: "pork-crackling", name: "Tóp mỡ", aliases: ["pork crackling"], category: "Thịt", emoji: "🥓", containsMeat: true, vegan: false },
  { id: "pork-paste", name: "Giò sống", aliases: ["mọc sống", "pork paste"], category: "Thịt", emoji: "🥩", containsMeat: true, vegan: false },
  { id: "pork-skin", name: "Bì lợn", aliases: ["bì heo", "pork skin"], category: "Thịt", emoji: "🥓", containsMeat: true, vegan: false },
  { id: "wood-ear", name: "Mộc nhĩ", aliases: ["nấm mèo", "wood ear mushroom"], category: "Rau củ", emoji: "🍄" },
  { id: "gac", name: "Gấc", aliases: ["thịt gấc", "gac fruit"], category: "Trái cây", emoji: "🔴" },
  { id: "gardenia-seed", name: "Hạt dành dành", aliases: ["dành dành", "gardenia seed"], category: "Gia vị", emoji: "🌼" },
];
export type RecipeIngredient = {
  ingredientId: string;
  sourceName?: string;
  quantity: number | null;
  unit: string;
  optional: boolean;
  role?: "main" | "required" | "seasoning" | "optional";
  note?: string;
  instructionAdded?: boolean;
};
export type RecipeStep = { order: number; instruction: string; durationMinutes?: number; imageUrl?: string; title?: string };
export type Recipe = {
  id: string;
  slug: string;
  name: string;
  author?: string;
  emoji: string;
  imageUrl?: string;
  imageFallbacks?: string[];
  publishedAt?: string;
  description: string;
  category: string;
  cuisine: "vietnamese" | "international" | "fusion";
  method: string;
  minutes: number | null;
  preparationTime: number | null;
  cookingTime: number | null;
  totalTime: number | null;
  difficulty: string;
  servings: number | null;
  nutritionPerServing?: Record<string, number>;
  required: string[];
  optional: string[];
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  equipment: string[];
  tips: string[];
  tags: string[];
  source: { type: "internal" | "website" | "youtube" | "tiktok" | "facebook"; url?: string; title: string };
  instructionReference?: { title: string; url: string; matchType: "exact" | "similar" };
  addedIngredients?: string[];
  verificationStatus: "verified" | "unverified" | "adapted";
  dataStatus: "full_recipe" | "ingredients_only" | "catalog_only";
};
const roleForIngredient = (ingredientId: string, optional: boolean): RecipeIngredient["role"] => {
  if (optional) return "optional";
  const category = ingredients.find((ingredient) => ingredient.id === ingredientId)?.category;
  if (category === "Gia vị") return "seasoning";
  if (["Thịt", "Hải sản", "Trứng", "Tinh bột"].includes(category ?? "")) return "main";
  return "required";
};
type RecipeSource = NonNullable<Recipe["instructionReference"]>;
const recipeSource = (url: string, title: string, matchType: RecipeSource["matchType"]): RecipeSource => ({ url, title, matchType });
const recipeStepTitle = (instruction: string): string => {
  const prefix = instruction.match(/^([^:]{2,28}):\s/);
  if (prefix) return prefix[1];
  if (/^(rửa|ngâm|bóc|gọt|nhặt|thái|cắt|làm sạch|trụng|sơ chế)/iu.test(instruction)) return "Sơ chế nguyên liệu";
  if (/^(trộn|cho|rây).{0,40}(bột|vỏ bánh).{0,50}(nhào|ủ|nước sôi|dẻo|mịn)/iu.test(instruction)) return "Chuẩn bị vỏ bánh";
  if (/^(trộn|quết|ướp|xay|nêm)/iu.test(instruction)) return "Chuẩn bị nhân";
  if (/^(nhào|cán|lăn|chia|vo|ấn|rây)/iu.test(instruction)) return "Chuẩn bị vỏ bánh";
  if (/^(đặt|gấp|gói|miết|cuộn|túm)/iu.test(instruction)) return "Gói và tạo hình";
  if (/^(hấp|chiên|luộc|nấu|hầm|rang|xào|đun)/iu.test(instruction)) return "Nấu chín";
  if (/^(pha|khuấy)/iu.test(instruction)) return "Pha nước chấm";
  if (/^(gắp|dọn|thưởng thức|dùng|vớt)/iu.test(instruction)) return "Hoàn tất món";
  return "Thực hiện";
};
const measured = (...items: Array<[string, number, string, boolean?]>): RecipeIngredient[] => items.map(([ingredientId, quantity, unit, optional = false]) => ({
  ingredientId, quantity, unit, optional, role: optional ? "optional" : roleForIngredient(ingredientId, false),
}));
const r = (id: string, name: string, emoji: string, category: string, method: string, minutes: number, required: string[], optional: string[], steps: string[], tips?: string): Recipe => ({
  id, slug: id, name, emoji, description: "", category,
  cuisine: ["pasta-tomato", "potato-mash"].includes(id) ? "international" : "vietnamese",
  method, minutes, preparationTime: null, cookingTime: null, totalTime: minutes, difficulty: "Chưa đánh giá", servings: null,
  required, optional, ingredients: [...required.map((ingredientId) => ({ ingredientId, quantity: null, unit: "", optional: false, role: roleForIngredient(ingredientId, false) })), ...optional.map((ingredientId) => ({ ingredientId, quantity: null, unit: "", optional: true, role: "optional" as const }))],
  steps: steps.map((instruction, index) => ({ order: index + 1, instruction })), equipment: [], tips: tips ? [tips] : [], tags: [category, method],
  source: { type: "internal", title: "Công thức nội bộ — chưa xác minh độc lập" }, verificationStatus: "unverified", dataStatus: "full_recipe",
});

const sourcedDish = (args: {
  id: string; name: string; category: string; method: string; imageUrl: string; sourceUrl: string; sourceTitle: string;
  servings: number; preparationTime: number; cookingTime: number; difficulty: string;
  amounts: Array<[string, number, string, boolean?]>; steps: string[]; tips?: string[];
  cuisine?: Recipe["cuisine"];
}): Recipe => {
  const amounts = measured(...args.amounts);
  const recipe = r(args.id, args.name, "🥟", args.category, args.method, args.preparationTime + args.cookingTime,
    amounts.filter((item) => !item.optional).map((item) => item.ingredientId),
    amounts.filter((item) => item.optional).map((item) => item.ingredientId), args.steps);
  return {
    ...recipe, cuisine: args.cuisine ?? "international", imageUrl: args.imageUrl, servings: args.servings,
    preparationTime: args.preparationTime, cookingTime: args.cookingTime,
    totalTime: args.preparationTime + args.cookingTime, minutes: args.preparationTime + args.cookingTime,
    difficulty: args.difficulty, ingredients: amounts,
    steps: args.steps.map((instruction, index) => ({ order: index + 1, instruction, title: recipeStepTitle(instruction) })),
    description: `${args.name} — công thức đã biên tập từ nguồn gốc; xem nguồn để đối chiếu.`,
    equipment: ["Tô trộn", "Dao và thớt", args.method.includes("hấp") ? "Xửng hấp" : "Chảo hoặc nồi"],
    tips: args.tips ?? [], tags: [args.category, args.method, ...(args.id === "moc-van-am-tet-ha-noi" ? ["Món Tết"] : [])],
    source: { type: "website", url: args.sourceUrl, title: args.sourceTitle },
    instructionReference: recipeSource(args.sourceUrl, args.sourceTitle, "exact"),
    verificationStatus: "adapted", dataStatus: "full_recipe",
  };
};

const dimSumRecipes: Recipe[] = [
  sourcedDish({ id: "dim-sum-wonton-shrimp-pork-soup", name: "Hoành thánh nhân tôm thịt", category: "Món nước", method: "ninh và luộc", imageUrl: "https://cdn.tgdd.vn/2020/11/CookRecipe/Avatar/xi%CC%81u-ma%CC%A3i-nhan-tom-thi%CC%A3t-thumbnail.jpg", sourceUrl: "https://www.dienmayxanh.com/vao-bep/cach-lam-hoanh-thanh-nhan-tom-thit-thom-ngon-don-gian-an-hoai-14272", sourceTitle: "Hoành thánh nhân tôm thịt — Điện máy XANH", servings: 4, preparationTime: 30, cookingTime: 270, difficulty: "Trung bình",
    amounts:[["wonton-wrapper",40,"lá"],["ground-pork",150,"g"],["shrimp",150,"g tôm bóc vỏ băm"],["fish-cake",50,"g chả cá thác lác"],["dried-shrimp",40,"g"],["mustard-greens",500,"g"],["pork-bones",1000,"g"],["chicken-bones",1000,"g"],["sandworm",20,"g"],["sesame-oil",0.25,"muỗng cà phê"],["egg",1,"lòng trắng"],["cilantro",2,"nhánh"],["scallion",2,"nhánh"],["pepper",0.5,"muỗng cà phê"],["rock-sugar",5,"muỗng canh"],["pork-crackling",100,"g",true],["tapioca-starch",1,"muỗng canh"],["oil",1,"muỗng canh"],["salt",2,"muỗng cà phê"],["msg",4,"muỗng cà phê"]],
    steps:["Rửa xương heo và xương gà, chần trong nước sôi 5–7 phút rồi rửa sạch bọt bẩn. Nhặt rửa cải ngọt, hành lá và ngò rí; để ráo. Ngâm tôm khô cho mềm.","Rang tiêu sọ trên chảo khô 3–4 phút đến thơm, để riêng. Rang sá sùng 5 phút, gỡ bỏ cát nếu có. Thêm 1 muỗng canh dầu vào chảo, xào tôm khô khoảng 3 phút.","Đun sôi 3 lít nước, cho xương, tiêu, sá sùng và tôm khô vào. Hạ lửa nhỏ, hầm liu riu 4 giờ; hớt bọt và châm thêm nước nóng nếu mực nước xuống quá thấp. Nêm muối, hạt nêm, bột ngọt và đường phèn.","Trộn thịt heo, tôm băm và chả cá với lòng trắng trứng, dầu mè, tiêu và 1 muỗng canh bột năng. Quết đến khi nhân dính. Đặt một muỗng cà phê nhân lên giữa lá hoành thánh, làm ẩm hai mép rồi gấp tam giác hoặc túm góc, miết kín để nhân không lọt ra.","Đun một nồi nước riêng sôi nhẹ. Thả hoành thánh từng mẻ, khuấy nhẹ đáy nồi; nấu khoảng 5–6 phút đến khi nổi và nhân chín. Vớt ra, không luộc trực tiếp trong nồi nước dùng để nước không đục.","Trụng cải ngọt trong nước sôi khoảng 1 phút, vớt để ráo. Chia hoành thánh và cải vào tô, chan nước dùng nóng, thêm hành lá, ngò rí và tóp mỡ nếu thích.","Nêm lại nước dùng trước khi chan. Nồi nước hầm xương cần giữ sôi liu riu, không sôi mạnh để nước trong." ]}),
  sourcedDish({ id: "dim-sum-ha-cao-xiu-mai-tom", name: "Há cảo xíu mại tôm hấp", category: "Món hấp", method: "hấp", imageUrl: "https://cdn.tgdd.vn/2022/01/CookRecipe/GalleryStep/thanh-pham-47.jpg", sourceUrl: "https://www.dienmayxanh.com/vao-bep/cach-lam-ha-cao-xiu-mai-tom-hap-thom-ngon-chuan-vi-don-gian-16308", sourceTitle: "Há cảo xíu mại tôm hấp — Điện máy XANH", servings: 4, preparationTime: 30, cookingTime: 25, difficulty: "Dễ",
    amounts: [["ground-pork",300,"g"],["pork-paste",300,"g"],["shrimp",250,"g tôm bóc vỏ"],["wonton-wrapper",24,"lá hấp"],["tapioca-starch",1,"muỗng canh"],["sesame-oil",1,"muỗng cà phê"],["shallot",2,"củ băm"],["carrot",0.5,"củ băm nhỏ"],["scallion",50,"g"],["fried-shallot",50,"g"],["sweet-soy-sauce",2,"muỗng canh"],["soy-sauce",1,"muỗng canh"],["oyster-sauce",1,"muỗng canh"],["stock-cube",2,"muỗng cà phê"],["sugar",1,"muỗng cà phê"],["pepper",0.5,"muỗng cà phê"],["msg",0.5,"muỗng cà phê",true]],
    steps:["Băm nhỏ hành tím, cà rốt và hành lá. Để riêng 24 con tôm nhỏ đã bóc vỏ, rút chỉ; nếu tôm lớn, cắt đôi theo chiều dọc.","Cho thịt heo xay, giò sống, hành phi, hành tím, cà rốt, hành lá, bột năng, hạt nêm, đường, tiêu và dầu mè vào tô. Quết một chiều 2–3 phút đến khi nhân dẻo dính; đậy kín, để lạnh 20 phút.","Trải lá hoành thánh lên thớt. Đặt khoảng 1 muỗng canh nhân vào giữa, ấn nhẹ một con tôm lên mặt nhân rồi túm mép lá quanh nhân, để mặt tôm lộ ra. Lặp lại đến hết.","Lót giấy nến đục lỗ hoặc lá chuối đã phết dầu vào xửng. Đun nước sôi trước, xếp bánh cách nhau để không dính.","Hấp lửa vừa khoảng 8–10 phút đến khi vỏ mềm và nhân chín hẳn. Tắt bếp, chờ 2 phút rồi lấy bánh ra; quét chút dầu tỏi để bánh không khô.","Pha xì dầu ngọt, xì dầu thường, dầu hào với 2 muỗng canh nước ấm. Nếu muốn sốt sánh, đun nhỏ lửa và khuấy cùng 1/2 muỗng cà phê bột năng hòa nước; ăn kèm bánh nóng."], tips:["Trang nguồn ghi lượng nguyên liệu rất lớn cho 4 người; các định lượng trong app đã giảm về mẻ gia đình, giữ đúng tỷ lệ cơ bản."]}),
  sourcedDish({ id: "dim-sum-ha-cao-so-diep", name: "Há cảo sò điệp", category: "Món hấp", method: "hấp", imageUrl: "https://cdn.tgdd.vn/2021/02/CookProduct/thumbcmscn-1200x676-20.jpg", sourceUrl: "https://www.dienmayxanh.com/vao-bep/cach-lam-ha-cao-so-diep-thom-ngon-dep-mat-de-lam-07722", sourceTitle: "Há cảo sò điệp — Điện máy XANH", servings: 4, preparationTime: 60, cookingTime: 40, difficulty: "Trung bình",
    amounts:[["scallop",200,"g"],["shrimp",100,"g"],["carrot",0.5,"củ"],["cilantro",2,"nhánh"],["flour",100,"g"],["water",50,"ml"],["salt",0.25,"muỗng cà phê"],["oil",1,"muỗng cà phê"],["shrimp-roe",1,"ít trứng tôm trang trí",true]],
    steps:["Rửa sò điệp và tôm; nếu dùng sò đông lạnh thì rã đông trong ngăn mát. Trụng sò 1–2 phút trong nước sôi rồi để ráo. Bóc vỏ, rút chỉ tôm.","Xay nhuyễn một nửa sò cùng tôm. Cắt cà rốt hạt lựu nhỏ, băm ngò rí. Trộn tất cả vào nhân, nêm nhúm muối; giữ nguyên phần sò còn lại để đặt lên mặt bánh.","Trộn bột mì với 50 ml nước và một nhúm muối, nhào đến khi thành khối mịn. Bọc kín, để nghỉ 30–60 phút.","Lăn bột thành sợi dài, chia thành 16 phần bằng nhau. Vo tròn từng phần, ấn dẹp rồi cán mỏng thành miếng tròn; phủ khăn ẩm lên phần bột chưa dùng để tránh khô.","Đặt một muỗng nhân vào giữa vỏ, đặt một miếng sò nguyên lên trên. Gấp và bóp mép xung quanh, để lộ mặt sò; miết kín đáy để nhân không rơi.","Đun sôi nước trong nồi hấp, phết một lớp dầu mỏng lên khay. Xếp bánh cách nhau, rắc trứng tôm nếu có và hấp 20–25 phút cho vỏ chín mềm, nhân nóng hoàn toàn.","Gắp bánh ra đĩa, dùng nóng với nước tương, mù tạt hoặc tương ớt." ]}),
  sourcedDish({ id: "dim-sum-xiu-mai-tom-thit", name: "Xíu mại người Hoa nhân tôm thịt", category: "Món hấp", method: "hấp", imageUrl: "https://cdn.tgdd.vn/2020/11/CookRecipe/Avatar/xi%CC%81u-ma%CC%A3i-nhan-tom-thi%CC%A3t-thumbnail.jpg", sourceUrl: "https://www.dienmayxanh.com/vao-bep/2-cach-lam-xiu-mai-nguoi-hoa-hap-dan-thom-ngon-don-gian-tai-05324", sourceTitle: "Xíu mại người Hoa nhân tôm thịt — Điện máy XANH", servings: 3, preparationTime: 30, cookingTime: 10, difficulty: "Trung bình",
    amounts:[["ground-pork",150,"g"],["shrimp",200,"g"],["wonton-wrapper",24,"miếng"],["egg",1,"quả"],["water-chestnut",25,"g"],["carrot",20,"g bào"],["chili",1,"muỗng cà phê ớt khoanh",true],["dark-soy-sauce",1,"muỗng cà phê"],["garlic",3,"tép"],["soy-sauce",3,"muỗng canh"],["fish-sauce",2,"muỗng cà phê"],["sesame-oil",1,"muỗng cà phê"],["sugar",3,"muỗng cà phê"],["cornstarch",1,"muỗng canh"],["scallion",2,"cây"],["vinegar",2,"muỗng canh"]],
    steps:["Bóc vỏ, rút chỉ tôm và rửa sạch. Băm nhuyễn khoảng 150 g tôm; giữ 50 g còn lại cắt hạt lựu để nhân có miếng tôm.","Trộn thịt heo, tôm băm, tỏi băm, trứng, 1 muỗng canh nước tương, nước mắm, dầu mè, 2 muỗng cà phê đường và bột bắp. Quết đến khi hỗn hợp dẻo; trộn thêm tôm hạt lựu, củ năng và hành lá.","Cắt bỏ bốn góc vuông của vỏ hoành thánh nếu muốn tạo dáng tròn. Đặt một muỗng nhân ở giữa, túm vỏ quanh nhân và để hở mặt trên; miết nhẹ đáy cho đứng, đặt cà rốt bào lên trên.","Đun nước sôi, lót lá chuối hoặc giấy nến có phết dầu vào xửng. Xếp xíu mại cách nhau và hấp lửa vừa 10 phút, đến khi nhân chín hoàn toàn.","Pha nước chấm từ 2 muỗng canh nước tương, 1 muỗng cà phê hắc xì dầu, 2 muỗng canh giấm, 1 muỗng cà phê đường và ớt khoanh; khuấy tan rồi nếm lại.","Dùng xíu mại khi còn nóng, chấm cùng nước sốt vừa pha." ]}),
  sourcedDish({ id: "dim-sum-xiu-mai-tom-ga", name: "Xíu mại người Hoa nhân tôm gà", category: "Món hấp", method: "hấp", imageUrl: "https://cdn.tgdd.vn/2020/11/CookRecipe/Avatar/xiu-mai-nhan-tom-ga-thumbnail.jpg", sourceUrl: "https://www.dienmayxanh.com/vao-bep/2-cach-lam-xiu-mai-nguoi-hoa-hap-dan-thom-ngon-don-gian-tai-05324", sourceTitle: "Xíu mại người Hoa nhân tôm gà — Điện máy XANH", servings: 2, preparationTime: 30, cookingTime: 15, difficulty: "Trung bình",
    amounts:[["chicken",300,"g thịt gà xay"],["shrimp",150,"g"],["wonton-wrapper",20,"miếng"],["dried-mushroom",8,"g nấm hương khô"],["scallion",34,"g"],["cornstarch",4,"muỗng cà phê"],["oyster-sauce",1,"muỗng canh"],["pepper",0.25,"muỗng cà phê"],["soy-sauce",2,"muỗng canh"],["rice-vinegar",3,"muỗng canh"],["sesame-oil",2,"muỗng canh"],["sugar",1.5,"muỗng cà phê"],["ginger",1,"muỗng cà phê gừng băm"],["garlic",20,"g"],["carrot",20,"g bào",true]],
    steps:["Bóc vỏ và rút chỉ tôm, băm nhuyễn. Ngâm nấm hương khô nước ấm 10–15 phút cho nở, rửa sạch, vắt ráo rồi băm nhỏ.","Pha nước chấm riêng: khuấy 2 muỗng canh nước tương, 3 muỗng canh giấm gạo, 1 muỗng canh dầu mè, 15 g tỏi băm và 1/2 muỗng cà phê đường.","Cho gà xay, tôm, nấm, hành lá, gừng, 5 g tỏi, bột bắp, tiêu, đường, 1 muỗng canh dầu mè và dầu hào vào tô. Trộn/quết đến khi nhân quyện và hơi dính.","Cắt bốn góc vỏ hoành thánh. Làm ẩm mép vỏ bằng nước, cho nhân vào giữa rồi túm mép lên quanh nhân, ấn nhẹ để giữ dáng; trang trí cà rốt bào.","Phết chút dầu mè lên xửng, đun nước sôi rồi xếp xíu mại cách nhau. Đậy nắp, hấp lửa vừa 15 phút; cắt thử một viên lớn để chắc chắn nhân gà đã chín.","Dọn nóng với nước chấm đã pha." ]}),
  sourcedDish({ id: "dim-sum-sui-cao-tom-thit", name: "Sủi cảo tôm thịt hấp", category: "Món hấp", method: "hấp", imageUrl: "https://cdn.tgdd.vn/2020/11/CookRecipe/GalleryStep/so-che-tom-9.jpg", sourceUrl: "https://www.dienmayxanh.com/vao-bep/dimsum-la-gi-goi-y-mot-vai-cach-lam-dimsum-don-gian-tai-nha-01171", sourceTitle: "Sủi cảo tôm thịt — Điện máy XANH", servings: 4, preparationTime: 40, cookingTime: 10, difficulty: "Trung bình",
    amounts:[["shrimp",250,"g"],["ground-pork",200,"g"],["pork-belly",50,"g mỡ heo băm"],["dried-mushroom",15,"g nấm hương ngâm mềm"],["dumpling-wrapper",24,"lá"],["cornstarch",1,"muỗng canh"],["sesame-oil",1,"muỗng cà phê"],["salt",0.5,"muỗng cà phê"],["pepper",0.25,"muỗng cà phê"],["water",2,"muỗng canh nước hòa bột bắp"]],
    steps:["Bóc vỏ, rút chỉ tôm; băm thô để còn miếng. Ngâm nấm khô cho mềm, vắt ráo và băm nhỏ. Thái mỡ heo thành hạt lựu thật nhỏ.","Hòa bột bắp với nước. Trộn thịt heo, tôm, muối và hỗn hợp bột; quết mạnh một chiều 2–3 phút đến khi nhân dính và có độ dai.","Cho mỡ heo, nấm và dầu mè vào trộn đều. Đậy kín nhân, để lạnh 15 phút cho dễ gói.","Đặt một muỗng nhân giữa vỏ sủi cảo. Làm ẩm mép vỏ bằng nước, gấp đôi thành bán nguyệt rồi tạo nếp gấp nhỏ ở một bên; ép kín các mép, tránh để hở khí.","Lót giấy nến đục lỗ trong xửng, xếp sủi cảo không chạm nhau. Đun sôi nước rồi hấp lửa lớn 6–10 phút, tùy kích thước, đến khi vỏ trong và nhân chín.","Dùng nóng với nước tương giấm hoặc dầu ớt. Có thể luộc thay cho hấp: thả vào nước sôi nhẹ, nấu 5–6 phút đến khi nổi và nhân chín." ]}),
  sourcedDish({ id: "dim-sum-ham-sui-gok", name: "Bánh nếp chiên nhân mặn Ham Sui Gok", category: "Món ăn vặt", method: "chiên ngập dầu", imageUrl: "https://thewoksoflife.com/wp-content/uploads/2026/03/ham-sui-gok-25-200x200.jpg", sourceUrl: "https://thewoksoflife.com/ham-sui-gok/", sourceTitle: "Ham Sui Gok — The Woks of Life", servings: 14, preparationTime: 210, cookingTime: 75, difficulty: "Khó",
    amounts:[["wheat-starch",0.5,"cup"],["water",0.5,"cup nước sôi cho bột tàn mì"],["glutinous-rice-flour",1.75,"cup"],["sugar",0.25,"cup"],["salt",0.25,"muỗng cà phê"],["water",0.75,"cup nước nhiệt độ phòng"],["lard",0.25,"cup"],["dried-mushroom",0.25,"cup nấm hương đã ngâm, băm"],["oil",2,"muỗng canh xào nhân, thêm dầu chiên"],["garlic",1,"muỗng canh băm"],["ginger",1,"muỗng cà phê băm"],["shallot",2,"muỗng canh băm"],["pork",115,"g heo nạc băm"],["dried-shrimp",2,"muỗng canh"],["salted-turnip",2,"muỗng canh băm"],["water",0.5,"cup nước ngâm nấm"],["shaoxing-wine",1,"muỗng cà phê"],["dark-soy-sauce",0.25,"muỗng cà phê"],["oyster-sauce",0.5,"muỗng canh"],["five-spice",0.125,"muỗng cà phê"],["cornstarch",1,"muỗng canh"],["water",2,"muỗng canh hòa bột bắp"],["cilantro",0.25,"cup băm"]],
    steps:["Khuấy bột tàn mì với 1/2 cup nước sôi trong tô chịu nhiệt đến khi ẩm đều. Tô khác trộn bột nếp, đường, muối và 3/4 cup nước thường.","Trộn phần bột tàn mì đã chần cùng hỗn hợp bột nếp và mỡ heo mềm. Nhào khoảng 10 phút đến khi bột dẻo, không nứt; bọc kín và làm lạnh ít nhất 3 giờ hoặc qua đêm.","Ngâm nấm hương cho mềm (nước sôi khoảng 2 giờ hoặc nước lạnh qua đêm), vắt khô, băm nhỏ và giữ lại nước ngâm. Ngâm tôm khô 20 phút rồi băm; băm củ cải muối, tỏi, gừng và hành tím.","Đun chảo nóng vừa cao, thêm dầu, tỏi, gừng và hành tím; đảo 1 phút. Cho heo băm vào xào đến hết màu hồng, tiếp theo thêm nấm, tôm khô và củ cải muối, đảo vài phút.","Thêm 1/2 cup nước ngâm nấm, rượu Thiệu Hưng, hắc xì dầu, dầu hào và ngũ vị hương. Nấu vài phút; khuấy bột bắp với nước rồi rót vào, đảo đến khi nhân sệt. Nêm muối, để nhân nguội hoàn toàn.","Chia bột thành 14 phần, mỗi phần khoảng 50 g. Vo tròn, ấn thành hõm đều, cho 1 muỗng canh nhân vào giữa rồi khép kín thành hình bán nguyệt; miết kín đường nối để dầu không lọt vào.","Đun dầu ngập trong nồi sâu đến 145–155°C. Chiên 4–5 chiếc mỗi mẻ: thả vào dầu, chiên 1 phút rồi tắt bếp và để dầu nóng dư nấu thêm 7–8 phút đến khi bánh nổi. Bật lại lửa nhỏ vừa, chiên thêm khoảng 7 phút cho vỏ giòn vàng; giữ nhiệt không quá 163°C.","Vớt bánh ra giá hoặc giấy thấm dầu, để nguội 2–3 phút rồi ăn khi vỏ còn giòn, ruột dẻo." ]}),
  sourcedDish({ id: "dim-sum-cheung-fun-tom", name: "Bánh cuốn tôm Hong Kong (Cheung Fun)", category: "Món hấp", method: "hấp", imageUrl: "https://thewoksoflife.com/wp-content/uploads/2019/03/shrimp-rice-rolls-200x200.jpg", sourceUrl: "https://thewoksoflife.com/shrimp-rice-noodle-rolls-cheung-fun/", sourceTitle: "Shrimp Cheung Fun — The Woks of Life", servings: 4, preparationTime: 165, cookingTime: 15, difficulty: "Khó",
    amounts:[["shrimp",225,"g"],["water",2,"muỗng canh ướp tôm"],["sugar",0.5,"muỗng cà phê"],["baking-soda",0.125,"muỗng cà phê"],["sesame-oil",0.25,"muỗng cà phê"],["salt",0.25,"muỗng cà phê"],["cornstarch",0.5,"muỗng cà phê"],["pepper",0.25,"muỗng cà phê"],["scallion",1,"cây lấy phần trắng"],["ginger",6,"lát"],["soy-sauce",2.5,"muỗng canh"],["dark-soy-sauce",2,"muỗng cà phê"],["sugar",5,"muỗng cà phê"],["water",80,"ml pha sốt"],["oyster-sauce",1,"muỗng cà phê"],["oil",1,"muỗng cà phê"],["rice-flour",40,"g"],["mung-bean-starch",9,"g"],["wheat-starch",18,"g"],["cornstarch",18,"g"],["salt",0.25,"muỗng cà phê"],["water",235,"ml pha bột"]],
    steps:["Bóc vỏ, rút chỉ tôm. Trộn tôm với 2 muỗng canh nước, đường và baking soda; đậy kín, để lạnh 2 giờ. Rửa dưới vòi nước nhẹ 5 phút, thấm thật khô rồi ướp dầu mè, muối, bột bắp và tiêu; giữ lạnh.","Cho hành trắng, gừng, nước tương, hắc xì dầu, đường, 80 ml nước, dầu hào và dầu vào nồi nhỏ. Đun lửa vừa nhỏ đến khi vừa sôi lăn tăn, tắt bếp; để nguội rồi vớt hành và gừng ra.","Trộn bột gạo, bột đậu xanh, bột tàn mì, bột bắp, muối và 235 ml nước; khuấy ít nhất 3 phút cho tan hoàn toàn, để bọt khí lắng. Làm nóng xửng hấp có nắp và chuẩn bị khay phẳng chống dính, quét dầu.","Xếp tôm thành một lớp trên đĩa và hấp 2 phút cho vừa chín, lấy ra ngay. Khuấy lại bột vì tinh bột lắng xuống đáy.","Đổ một lớp bột thật mỏng vào khay đã quét dầu. Hấp trong xửng nước sôi, đậy nắp khoảng 2 phút đến khi lớp bánh trong và đông; đặt vài con tôm ở mép, cuộn lớp bánh lại bằng spatula đã quét dầu.","Chuyển cuốn bánh ra đĩa đã phết dầu. Lặp lại với phần bột còn lại, không đổ bánh quá dày. Cắt cuốn thành khúc, rưới sốt xì dầu ngọt và dùng ngay khi còn nóng." ]}),
  sourcedDish({ id: "dim-sum-gyoza-wrappers", name: "Vỏ sủi cảo / Gyoza tự làm", category: "Món căn bản", method: "nhào bột", imageUrl: "https://cdn.justonecookbook.com/spai/q_glossy%2Bret_img%2Bto_auto/www.justonecookbook.com/wp-content/uploads/2025/09/How-to-Make-Gyoza-Wrappers-5121-I-250x250.jpg", sourceUrl: "https://www.justonecookbook.com/gyoza-wrappers/", sourceTitle: "Homemade Gyoza Wrappers — Just One Cookbook", servings: 40, preparationTime: 75, cookingTime: 0, difficulty: "Trung bình",
    amounts:[["flour",240,"g bột mì đa dụng"],["salt",0.5,"muỗng cà phê"],["water",120,"ml nước vừa đun sôi, thêm nếu cần"],["cornstarch",40,"g để cán và chống dính"]],
    steps:["Rây bột vào tô lớn. Hòa muối trong nước vừa đun sôi, rồi rót từ từ vào bột, dùng spatula khuấy cho bột vón lại. Nếu còn khô vụn, thêm nước nóng từng 1/2 muỗng canh.","Chuyển bột ra mặt bàn, nhào khoảng 10 phút đến khi khối bột mịn. Chia đôi, vê mỗi nửa thành thanh dài khoảng 4 cm, bọc kín và để nghỉ 30 phút.","Rắc bột bắp lên mặt bàn. Cắt mỗi thanh thành miếng dày khoảng 2 cm, giữ phần chưa làm dưới khăn ẩm để bột không khô.","Vo từng miếng thành viên, ấn dẹt. Cán từ tâm ra ngoài thành miếng tròn đường kính khoảng 7–8 cm, phần rìa mỏng hơn tâm một chút; xoay bột sau mỗi lượt cán để tròn đều.","Rắc bột bắp giữa từng lá để chống dính. Dùng ngay hoặc xếp kín trong hộp và giữ lạnh; nếu cấp đông thì rắc bột bắp kỹ giữa các lá." ]}),
  sourcedDish({ id: "dim-sum-wonton-wrappers", name: "Vỏ hoành thánh tự làm", category: "Món căn bản", method: "nhào bột", imageUrl: "https://thewoksoflife.com/wp-content/uploads/2022/08/how-to-make-wonton-wrappers-15-200x200.jpg", sourceUrl: "https://thewoksoflife.com/how-to-make-wonton-wrappers/", sourceTitle: "How to Make Wonton Wrappers — The Woks of Life", servings: 24, preparationTime: 120, cookingTime: 0, difficulty: "Trung bình",
    amounts:[["flour",420,"g bột mì dai/bread flour"],["water",235,"ml nước hơi ấm"],["cornstarch",50,"g để áo bột"]],
    steps:["Cho bột mì vào tô, thêm nước hơi ấm và trộn mạnh bằng spatula đến khi bột rời thành mảng lổn nhổn. Nhào tay khoảng 5 phút cho khối bột tương đối kết dính.","Đậy tô lên khối bột hoặc bọc kín, để nghỉ tối thiểu 30 phút và tối đa 4 giờ. Sau khi nghỉ, bột sẽ mềm dẻo và mịn hơn.","Chia bột thành 4 phần, giữ các phần chưa dùng dưới tô để không khô. Cán sơ một phần thành hình chữ nhật đủ mỏng để đưa qua máy cán mì.","Phủ bột bắp kỹ hai mặt. Cán qua máy từ nấc dày nhất, giảm từng nấc đến khi lá bột mỏng gần như giấy; nếu cán tay, cán mỏng đều và phủ bột bắp để tránh dính.","Cắt bỏ viền để tạo hình chữ nhật rồi cắt thành miếng vuông khoảng 8–9 cm. Xếp các lá với bột bắp giữa từng lớp. Dùng trong vòng một giờ hoặc cấp đông ngay để nhân sau này không làm ướt vỏ." ]}),
  sourcedDish({ id: "dim-sum-ha-cao-tom-thit", name: "Há cảo hấp nhân tôm thịt", category: "Món hấp", method: "hấp", imageUrl: "https://img.youtube.com/vi/G6CH6QKVV4U/maxresdefault.jpg", sourceUrl: "https://www.dienmayxanh.com/vao-bep/cach-lam-ha-cao-dung-chuan-don-gian-de-lam-tai-nha-01412", sourceTitle: "Há cảo hấp nhân tôm thịt — Điện máy XANH", servings: 4, preparationTime: 30, cookingTime: 15, difficulty: "Dễ",
    amounts:[["ground-pork",200,"g"],["shrimp",300,"g tôm xay"],["wheat-starch",110,"g"],["tapioca-starch",20,"g"],["water-chestnut",50,"g"],["scallion",3,"nhánh"],["sesame-oil",1,"muỗng canh"],["stock-cube",1,"muỗng canh hạt nêm"],["sugar",1,"muỗng canh"],["pepper",1,"muỗng cà phê"],["water",175,"ml nước sôi cho bột"]],
    steps:["Gọt củ năng, rửa sạch và cắt hạt lựu nhỏ. Rửa hành lá, bỏ rễ và phần hư, thái nhỏ.","Trộn tôm xay, thịt heo, củ năng, hành lá, hạt nêm, đường, dầu mè và tiêu. Quết đến khi nhân quyện và dính nhẹ.","Trộn bột tàn mì với bột năng. Rót từ từ 175 ml nước sôi vào, vừa rót vừa khuấy đến khi bột quánh. Đậy kín 5 phút cho bột hấp hơi.","Khi bột còn ấm, nhào cẩn thận đến khi mịn dẻo. Chia thành viên nhỏ cỡ hai ngón tay; phủ khăn ẩm lên phần chưa dùng.","Ấn/cán từng viên thành miếng tròn mỏng, để giữa 1 muỗng cà phê nhân rồi gấp nếp và miết kín mép. Không cho quá nhiều nhân để bánh không bục.","Đặt bánh lên xửng có lót giấy nến hoặc phết dầu, chừa khoảng cách. Hấp lửa lớn khoảng 10 phút, đến khi vỏ chuyển trong và nhân chín. Dùng với nước tương pha giấm." ]}),
  sourcedDish({ id: "dim-sum-ha-cao-bot-mi-bot-nang", name: "Há cảo vỏ bột mì và bột năng", category: "Món hấp", method: "hấp hoặc áp chảo", imageUrl: "https://cdn.tgdd.vn/2021/02/CookProduct/thumbcmscn-1200x676-20.jpg", sourceUrl: "https://www.dienmayxanh.com/vao-bep/cach-lam-ha-cao-bang-bot-mi-va-bot-nang-dai-ngon-cuc-de-cho-23684", sourceTitle: "Há cảo bột mì và bột năng — Điện máy XANH", servings: 3, preparationTime: 30, cookingTime: 45, difficulty: "Trung bình",
    amounts:[["flour",220,"g"],["tapioca-starch",60,"g"],["salt",0.5,"muỗng cà phê"],["blue-pea-flower",5,"g hoa đậu biếc khô"],["ground-pork",200,"g"],["dark-soy-sauce",1,"muỗng cà phê"],["stock-cube",1,"muỗng cà phê"],["pepper",0.25,"muỗng cà phê"],["scallion",2,"nhánh"],["garlic",2,"tép"],["soy-sauce",1,"muỗng canh"],["water",120,"ml nước nóng, thêm từ từ"]],
    steps:["Ngâm hoa đậu biếc trong nước nóng 5–10 phút đến khi nước xanh đậm, lọc bỏ hoa và đun nước lại cho sôi. Chia bột thành hai phần để làm vỏ xanh và vỏ trắng.","Vỏ xanh: trộn 110 g bột mì, 30 g bột năng và nhúm muối; rót nước hoa đậu biếc đang sôi từ từ, khuấy bằng đũa. Khi bớt nóng, nhào đến khi bột mịn dẻo. Vỏ trắng làm tương tự với 110 g bột mì (bài nguồn cũng gợi ý bột tàn mì), 30 g bột năng và nước sôi.","Bọc kín hai khối bột, để nghỉ 15 phút. Nếu bột khô, thêm nước nóng từng thìa cà phê; nếu nhão, rắc ít bột năng. Chia mỗi khối thành viên nhỏ và phủ khăn ẩm.","Trộn thịt xay với hành lá, tỏi băm, hắc xì dầu, hạt nêm và tiêu. Đặt một muỗng nhân giữa từng miếng vỏ cán mỏng, gấp và miết kín mép.","Để hấp, đặt bánh lên xửng có lót giấy nến, hấp trên nồi nước sôi 8–10 phút đến khi vỏ mềm và nhân chín. Để áp chảo, cho bánh vào chảo chống dính có chút dầu và nước, đậy nắp hấp đến khi chín; mở nắp cho cạn nước rồi áp đáy vàng giòn.","Dùng nóng với nước tương. Không đổ nước sôi quá nhanh vào bột; điều chỉnh lượng nước từ từ để bột không nhão." ]}),
  sourcedDish({ id: "dim-sum-cha-tom-thit-ga", name: "Chả tôm thịt gà chiên dai giòn", category: "Món chiên", method: "hấp rồi chiên", imageUrl: "https://cdn.tgdd.vn/2021/07/CookRecipe/GalleryStep/thanh-pham-1394.jpg", sourceUrl: "https://www.dienmayxanh.com/vao-bep/cach-lam-cha-tom-thit-ga-chien-dai-gion-bang-may-xay-sinh-to-12064", sourceTitle: "Chả tôm thịt gà chiên — Điện máy XANH", servings: 4, preparationTime: 140, cookingTime: 15, difficulty: "Dễ",
    amounts:[["chicken",400,"g thịt đùi gà bỏ xương"],["shrimp",160,"g"],["cornstarch",25,"g hoặc bột năng"],["baking-powder",7,"g"],["stock-cube",0.5,"muỗng canh bột nêm gà"],["chili-powder",0.5,"muỗng canh bột ớt Hàn, tùy chọn",true],["lemongrass",0.5,"muỗng canh bột sả"],["garlic",0.5,"muỗng canh bột tỏi"],["onion",0.5,"muỗng canh bột hành"],["pepper",0.5,"muỗng canh"],["msg",1,"muỗng cà phê"],["salt",0.5,"muỗng cà phê"],["sugar",0.5,"muỗng cà phê"],["oil",350,"ml chiên, chia phần 50 ml ướp"]],
    steps:["Xát thịt gà với chút muối, rửa sạch, thấm khô rồi thái miếng nhỏ. Bóc vỏ, rút chỉ tôm, rửa và để thật ráo; băm nhỏ tôm.","Trộn gà và tôm với bột ngọt, bột nêm gà, muối, đường, bột ớt (nếu dùng), bột sả, bột hành, bột tỏi, tiêu, bột bắp, bột nở và 50 ml dầu ăn.","Bọc kín tô và để ngăn đá khoảng 2 giờ cho hỗn hợp thật lạnh nhưng chưa đông cứng. Chia thành 4–5 mẻ nhỏ, xay từng mẻ đến khi nhuyễn mịn, dẻo quánh; dừng giữa các lượt nếu cối nóng.","Làm nóng xửng với nước sôi. Thoa chút dầu lên tay, lấy thìa cà phê hỗn hợp vo thành viên nhỏ rồi xếp lên xửng; hấp khoảng 5 phút cho viên định hình và chín sơ.","Đun dầu trong chảo sâu lòng ở lửa vừa. Chiên từng mẻ viên chả, lật thường xuyên đến khi vàng đều và chín nóng bên trong; vớt ra giấy thấm dầu.","Ăn nóng với tương ớt, hoặc để nguội hoàn toàn rồi cấp đông kín. Khi dùng lại, chiên nóng đến khi phần giữa nóng đều." ],tips:["Giữ thịt lạnh trước và trong khi xay để chả không bị bở; dùng nhiệt kế thực phẩm nếu có để đảm bảo tâm viên gà chín an toàn."]}),
];

const tetRecipes: Recipe[] = [
  sourcedDish({
    id: "moc-van-am-tet-ha-noi",
    name: "Mọc vân ám ngũ sắc",
    category: "Món đông",
    method: "hấp và làm đông",
    imageUrl: "https://vcdn1-giadinh.vnecdn.net/2023/01/06/Buoc-5-5-2141-1672982498.jpg?dpr=1&fit=crop&h=0&q=100&s=eEmVmB6GXs18dojBMOVOtw&w=1020",
    sourceUrl: "https://vnexpress.net/doi-song-cooking-moc-van-am-4556979.html",
    sourceTitle: "Cách làm mọc vân ám - món thất truyền của Tết Hà Nội xưa — VnExpress",
    servings: 4,
    preparationTime: 30,
    cookingTime: 30,
    difficulty: "Trung bình",
    cuisine: "vietnamese",
    amounts: [
      ["pork-paste", 500, "g giò sống"], ["pork-bones", 500, "g xương lợn"], ["pork-skin", 200, "g bì lợn"],
      ["gac", 30, "g thịt gấc để tạo màu đỏ"], ["pandan-leaf", 6, "lá, xay lọc lấy nước tạo màu xanh"],
      ["gardenia-seed", 4, "hạt, ngâm lấy nước tạo màu vàng"], ["dried-mushroom", 20, "g nấm hương khô, ngâm mềm băm nhỏ tạo màu đen"],
      ["wood-ear", 20, "g mộc nhĩ khô, ngâm mềm băm nhỏ"], ["quail-egg", 15, "quả trứng cút luộc"],
      ["carrot", 1, "củ nhỏ, tỉa hoa trang trí", true], ["snow-peas", 50, "g đậu Hà Lan trang trí", true],
      ["fish-sauce", 1, "muỗng canh hoặc nêm vừa ăn", true], ["stock-cube", 1, "muỗng cà phê, gia giảm", true],
      ["pepper", 0.5, "muỗng cà phê"], ["salt", 1, "muỗng cà phê, chia phần nêm"],
      ["cooking-wine", 1, "muỗng canh rượu trắng sơ chế bì"], ["ginger", 20, "g gừng đập dập sơ chế bì"],
      ["shallot", 3, "củ hành khô đập dập ninh nước dùng"], ["water", 1800, "ml, chia để ninh xương và bì"],
      ["oil", 1, "muỗng cà phê thoa tay khi vê mọc", true],
    ],
    steps: [
      "Luộc sơ bì lợn với nước và 1 muỗng canh rượu trắng, vớt ra rửa sạch. Chia bì: một phần cắt hạt lựu trộn với giò sống, phần còn lại để ninh lấy nước đông; sau khi ninh, phần bì này sẽ thái sợi.",
      "Trộn giò sống với bì hạt lựu, mộc nhĩ và nấm hương đã ngâm mềm, thái nhỏ. Nêm tiêu và một ít hạt nêm; giò sống vốn đã mặn nên nêm nhẹ. Quết đến khi hỗn hợp dẻo, chia đều thành 5 phần.",
      "Tạo 5 màu: giữ một phần trắng nguyên bản; trộn lần lượt một phần với thịt gấc dầm nhuyễn để có màu đỏ, nước lá dứa xay lọc để có màu xanh, nước hạt dành dành ngâm nóng để có màu vàng, và nấm hương băm để có màu sẫm. Điều chỉnh lượng nước màu từ từ để nhân không bị nhão.",
      "Làm ẩm hoặc thoa chút dầu lên tay. Bọc mỗi phần mọc quanh trứng cút luộc nếu dùng, vê thành viên tròn; hấp riêng từng màu ở lửa nhỏ vừa khoảng 25–30 phút đến khi mọc chín. Gắp ra để nguội.",
      "Chà bì lợn còn lại với gừng đập dập để khử mùi. Chần xương lợn và bì qua nước sôi, rửa sạch. Cho vào nồi với khoảng 1,8 lít nước, hành khô đập dập và chút muối; ninh lửa nhỏ, hé vung và thường xuyên hớt bọt để nước trong. Ninh đến khi bì mềm nhừ, nước có độ dính tự nhiên; lọc lấy nước trong, để nguội bớt và hớt váng mỡ.",
      "Xếp các viên mọc ngũ sắc vào bát sâu lòng, trang trí cà rốt tỉa hoa và đậu Hà Lan đã chần. Rắc phần bì thái sợi, chan nước dùng bì đã lọc ngập viên mọc. Để nguội rồi cho vào ngăn mát tủ lạnh ít nhất 6–8 giờ, đến khi nước đông trong và chắc. Dùng lạnh, có thể ăn kèm mắm ớt.",
    ],
    tips: [
      "Nguồn VnExpress ghi 500 g giò sống, 500 g xương lợn, 200 g bì lợn và nêu các nguyên liệu tạo màu/trang trí nhưng không định lượng. Định lượng phần màu và trứng cút được đối chiếu từ công thức mọc vân ám của Điện máy XANH; gia vị và lượng nước là mức tham khảo để nấu mẻ gia đình.",
      "Thời gian nấu tham khảo 60 phút theo bài VnExpress, chưa tính thời gian làm đông. Mẻ này cần ít nhất 6–8 giờ trong tủ lạnh để đông hoàn toàn.",
    ],
  }),
];

const banhNgheGoCong = sourcedDish({
  id: "banh-nghe-go-cong",
  name: "Bánh nghệ Gò Công",
  category: "Món ăn nhẹ",
  method: "hấp",
  imageUrl: "https://cdn.tgdd.vn/2021/06/CookProduct/1200-1200x676-64.jpg",
  sourceUrl: "https://www.dienmayxanh.com/vao-bep/cach-lam-banh-nghe-go-cong-dai-ngon-thom-beo-don-gian-11189",
  sourceTitle: "Cách làm bánh nghệ Gò Công — Điện máy XANH",
  servings: 4,
  preparationTime: 45,
  cookingTime: 15,
  difficulty: "Dễ",
  cuisine: "vietnamese",
  amounts: [
    ["glutinous-rice-flour", 200, "g bột nếp"], ["rice-flour", 100, "g bột gạo"],
    ["tapioca-starch", 100, "g bột năng"], ["salt", 1, "muỗng cà phê"],
    ["water", 300, "ml nước sôi, cho từ từ vào bột"], ["water", 100, "ml nước, thêm khi nhào"],
    ["oil", 2, "muỗng canh"],
  ],
  steps: [
    "Cho bột nếp, bột gạo, bột năng và muối vào tô lớn, trộn đều. Đong riêng 300 ml nước vừa sôi; rót từng ít một vào hỗn hợp bột, vừa rót vừa dùng muỗng khuấy để bột hút nước đồng đều và không vón cục.",
    "Khi bột đã kết dính và bớt nóng, thêm từ từ 100 ml nước còn lại rồi dùng tay nhào. Nhào đến khi khối bột dẻo, mịn, không còn bột khô; nếu bột còn nóng, chờ nguội bớt trước khi nhào để tránh bỏng.",
    "Thoa 2 muỗng canh dầu ăn đều quanh khối bột, đặt lại vào tô và đậy kín. Để bột nghỉ 20 phút cho bột mềm và dễ bắt sợi. Trong lúc chờ, cắt giấy nến thành nhiều miếng khoảng 7 × 10 cm, chuẩn bị xửng hấp và đun sẵn nước.",
    "Cho một phần bột vào túi bắt kem, cắt đầu túi vừa đủ để bóp thành sợi. Trên từng miếng giấy nến, bóp nhiều đường bột song song theo chiều dọc, sau đó bóp thêm các đường ngang đan qua để tạo miếng lưới chữ nhật. Làm từng ít bánh để các sợi không bị khô trước khi hấp.",
    "Xếp các miếng giấy nến có bánh vào xửng, chừa khoảng cách để hơi nước lưu thông. Khi nước trong nồi sôi mạnh, đặt xửng lên, đậy kín nắp và hấp 8–10 phút. Bánh chín khi các sợi bột chuyển trong, dẻo và kết dính; lấy ra cẩn thận vì giấy và hơi nước rất nóng.",
    "Để bánh nguội bớt rồi nhẹ tay cuộn từng miếng lại, gỡ giấy nến. Phết mỡ hành lên trên hoặc dọn ăn kèm thịt heo quay, rau sống và nước mắm chua ngọt theo khẩu vị.",
  ],
  tips: [
    "Nguồn ghi phần đồ ăn kèm là ‘một ít’ và không nêu định lượng cụ thể; app để phần ăn kèm tùy chọn, không tự đặt số lượng.",
    "Tên bánh nghệ Gò Công không có nghĩa là bánh dùng củ nghệ; công thức nguồn dùng bột nếp, bột gạo và bột năng, bánh thành phẩm trắng ngà trong.",
  ],
});
banhNgheGoCong.ingredients.push(
  { ingredientId: "scallion", sourceName: "Mỡ hành ăn kèm", quantity: null, unit: "tùy thích", optional: true, role: "optional" },
  { ingredientId: "fish-sauce", sourceName: "Nước mắm chua ngọt ăn kèm", quantity: null, unit: "tùy thích", optional: true, role: "optional" },
  { ingredientId: "pork", sourceName: "Thịt heo quay ăn kèm", quantity: null, unit: "tùy thích", optional: true, role: "optional" },
);
banhNgheGoCong.optional.push("scallion", "fish-sauce", "pork");

type SauceAmount = [ingredientId: string, quantity: number, unit: string, optional?: boolean];
const dippingSauce = (id: string, name: string, amounts: SauceAmount[], steps: string[], imageUrl: string, tips = "Nêm nếm lại theo độ mặn, chua và cay của nguyên liệu thực tế."): Recipe => {
  const required = amounts.filter((item) => !item[3]).map(([ingredientId]) => ingredientId);
  const optional = amounts.filter((item) => item[3]).map(([ingredientId]) => ingredientId);
  return {
    ...r(id, name, "🥣", "Nước chấm", "pha nước chấm", 10, required, optional, steps, tips),
    servings: 4,
    imageUrl,
    description: "Công thức do người dùng cung cấp; ảnh là minh họa AI.",
    ingredients: amounts.map(([ingredientId, quantity, unit, isOptional = false]) => ({
      ingredientId, quantity, unit, optional: isOptional,
      role: isOptional ? "optional" : roleForIngredient(ingredientId, false),
    })),
    source: { type: "facebook", title: "Công thức do người dùng cung cấp" },
    verificationStatus: "unverified",
    dataStatus: "full_recipe",
  };
};
const dippingSauceRecipes: Recipe[] = [
  dippingSauce("dipping-green-chili-lime", "Muối ớt xanh", [
    ["lime", 100, "g chanh quả"], ["kaffir-lime-leaf", 4.5, "4–5 lá"], ["chili", 7.5, "5–10 g ớt xanh, gia giảm độ cay"], ["sugar", 30, "g"], ["salt", 10, "g"], ["msg", 2.5, "2–3 g"], ["condensed-milk", 1, "thìa canh ăn phở"], ["mustard-powder", 2, "thìa cà phê"],
  ], ["Chanh vắt lấy nước, bỏ hạt; ớt xanh rửa sạch, thái nhỏ. Lá chanh rửa sạch, thái nhỏ.", "Cho nước chanh, ớt xanh, lá chanh, đường, muối, mì chính, sữa đặc và bột mù tạt vào máy xay.", "Xay nhuyễn hỗn hợp là xong."], "/images/recipes/dipping-sauces/muoi-ot-xanh.webp"),
  dippingSauce("dipping-ginger-fish-sauce", "Nước chấm mắm gừng", [
    ["fish-sauce", 50, "ml"], ["lime", 1, "quả"], ["ginger", 20, "g"], ["pepper", 1, "thìa cà phê"], ["chili", 1.5, "quả", true], ["sugar", 20, "g"], ["water", 100, "ml"], ["msg", 1, "thìa cà phê", true],
  ], ["Gừng cạo vỏ, giã hoặc xay nhỏ cùng ớt tươi; chanh vắt lấy nước cốt.", "Hòa tan đường và mì chính (nếu dùng) trong 100 ml nước đun sôi để nguội.", "Thêm nước mắm, nước cốt chanh, gừng và ớt vào bát nước đường; khuấy đều, nếm lại."], "/images/recipes/dipping-sauces/mam-gung.webp"),
  dippingSauce("dipping-thai-style", "Nước chấm Thái Lan", [
    ["shallot", 5, "g"], ["chili", 1, "quả"], ["garlic", 5, "g"], ["cilantro", 1, "thìa cà phê rau mùi ta"], ["water", 10, "g"], ["fish-sauce", 5, "g"], ["sugar", 5, "g"], ["lime", 5, "g nước cốt chanh"], ["peanut", 0.25, "thìa"],
  ], ["Hành tím lột vỏ, thái mỏng; tỏi băm nhỏ; rau mùi ta rửa sạch, thái nhỏ; ớt băm nhỏ.", "Cho nước mắm, nước cốt chanh, đường và nước đun sôi để nguội vào bát, khuấy tan.", "Thêm tỏi, ớt, hành tím, rau mùi ta và lạc, trộn đều."], "/images/recipes/dipping-sauces/nuoc-cham-thai-lan.webp"),
  dippingSauce("dipping-crab-citrus", "Nước chấm cua ghẹ", [
    ["sugar", 50, "g"], ["chili-sauce", 50, "g"], ["fish-sauce", 25, "ml"], ["garlic", 10, "g"], ["vinegar", 50, "ml"], ["kumquat", 15, "g"], ["kaffir-lime-leaf", 3, "lá"], ["lime", 1, "quả", true],
  ], ["Tỏi bóc vỏ, băm nhỏ; quất thái lát mỏng, lá chanh thái sợi.", "Khuấy đường, tương ớt, nước mắm và giấm cho tan.", "Thêm tỏi, quất và lá chanh, trộn đều rồi dùng với cua hoặc ghẹ."], "/images/recipes/dipping-sauces/nuoc-cham-cua-ghe.webp"),
  dippingSauce("dipping-chicken-salt", "Muối chấm gà", [
    ["kumquat", 6, "trái tắc gần chín"], ["seasoned-salt", 2, "thìa cà phê"], ["chili", 3.5, "3–4 quả ớt xanh hoặc đỏ"], ["pepper", 0.33, "thìa cà phê"], ["msg", 0.33, "thìa cà phê"], ["sugar", 2, "thìa cà phê"], ["condensed-milk", 1.5, "1–2 thìa cà phê", true], ["garlic", 3, "2–3 nhánh", true], ["ginger", 1, "1 nhánh nhỏ", true], ["shallot", 1, "1 củ hành khô", true], ["kaffir-lime-leaf", 3, "3 lá", true],
  ], ["Vắt tắc lấy nước, giữ lại 2–3 vỏ tắc. Nếu có, nướng sơ hành khô và gừng cho thơm.", "Băm hoặc giã nhuyễn hành, tỏi, ớt, lá chanh, gừng và vỏ tắc; có thể dùng máy xay.", "Cho bột canh, tiêu, mì chính, đường, sữa đặc và nước tắc vào, giã hoặc xay hòa quyện. Nếm lại; công thức gốc ghi món này hợp chấm gà và nhiều món khác."], "/images/recipes/dipping-sauces/muoi-cham-ga.webp"),
  dippingSauce("dipping-sweet-sour-fish-sauce", "Nước mắm chua ngọt", [
    ["fish-sauce", 4, "thìa canh nước mắm"], ["sugar", 4, "thìa canh đường"], ["water", 2, "thìa canh nước đun sôi để nguội"], ["lime", 1, "quả chanh"], ["garlic", 1, "thìa canh tỏi băm"], ["chili", 0.5, "thìa canh ớt băm", true], ["msg", 0.5, "thìa cà phê mì chính", true],
  ], ["Băm tỏi và ớt. Vắt một nửa quả chanh vào ớt băm, giữ lại nửa quả còn lại.", "Hòa tan đường trong nước đun sôi để nguội rồi cho nước mắm vào.", "Cho tỏi và ớt đã ngâm chanh vào bát nước mắm. Vắt nốt nửa quả chanh, nêm lại cho vừa chua ngọt; mì chính có thể thêm nếu dùng."], "/images/recipes/dipping-sauces/nuoc-mam-chua-ngot.webp"),
  dippingSauce("dipping-tamarind-fish-sauce", "Nước chấm mắm me", [
    ["tamarind", 50, "g me chua (me vắt hoặc me quả)"] , ["fish-sauce", 25, "g"], ["water", 200, "ml"], ["sugar", 50, "g"], ["garlic", 20, "g"], ["chili", 0.5, "thìa cà phê ớt bột hoặc 1 quả ớt tươi", true],
  ], ["Ngâm me với nước nóng cho mềm, dằm và lọc lấy phần thịt me, bỏ hạt.", "Cho đường, me, nước mắm và nước vào nồi, đun lửa nhỏ đến khi sốt sánh nhẹ.", "Tắt bếp, trộn tỏi và ớt băm vào. Để nguội trước khi dùng."], "/images/recipes/dipping-sauces/mam-me.webp"),
  dippingSauce("dipping-creamy-seafood", "Sốt chấm hải sản kem", [
    ["chili", 2, "quả ớt sừng", true], ["salt", 1, "thìa canh ăn phở muối"], ["sugar", 1.5, "thìa canh ăn phở đường"], ["msg", 0.5, "thìa cà phê bột ngọt", true], ["condensed-milk", 2, "thìa canh sữa đặc"], ["lime", 3, "thìa canh nước cốt quất hoặc chanh"], ["kaffir-lime-leaf", 5, "lá chanh"],
  ], ["Ớt sừng không cay hoặc cay ít đem luộc chín, băm thật nhuyễn.", "Cho muối, đường, bột ngọt (nếu dùng), sữa đặc và nước cốt quất hoặc chanh vào bát.", "Thái nhỏ lá chanh, cho vào bát rồi xay/khuấy cùng hỗn hợp khoảng 2 giây cho hòa quyện."], "/images/recipes/dipping-sauces/nuoc-cham-hai-san.webp"),
  dippingSauce("dipping-soy-sauce-herbs", "Nước chấm xì dầu", [
    ["soy-sauce", 100, "ml xì dầu"], ["garlic", 20, "g tỏi"], ["chili", 0.25, "thìa cà phê ớt bột hoặc 1 quả ớt tươi", true], ["sugar", 10, "g đường"], ["vinegar", 10, "g dấm ăn"], ["msg", 5, "g mì chính"], ["cilantro", 1, "thìa canh rau mùi tàu hoặc hành lá"], ["sesame", 10, "g vừng rang chín"], ["sesame-oil", 20, "g dầu mè"],
  ], ["Tỏi băm nhỏ; nếu dùng ớt bột thì không cần thêm ớt tươi. Rau mùi tàu hoặc hành lá rửa sạch, thái nhỏ.", "Cho xì dầu, đường, tỏi, ớt bột hoặc ớt tươi, mì chính, dấm và rau thơm vào bát.", "Rang vừng chín. Đun nóng dầu mè, rưới lên bát gia vị rồi trộn đều."], "/images/recipes/dipping-sauces/nuoc-cham-xi-dau.webp"),
  dippingSauce("dipping-shrimp-paste", "Mắm tôm đánh bông ăn bún đậu", [
    ["shrimp-paste", 100, "ml (6 muỗng canh vun)"], ["sugar", 60, "g (3 muỗng canh vun)"], ["lime", 1, "quả chanh"], ["shallot", 1, "ít hành tím"], ["oil", 2, "muỗng canh dầu ăn"], ["msg", 0.5, "thìa cà phê bột ngọt", true], ["garlic", 1, "tép", true], ["chili", 1, "quả", true],
  ], ["Đong mắm tôm ra tô/chén, cho đường và bột ngọt (nếu dùng) vào đánh đến khi đường tan. Nếm thử, nếu vị ngọt đã vừa miệng thì dừng.", "Với 3–4 người ăn, đong 100 ml mắm tôm và đánh tan với 60 g đường (3 muỗng canh vun) là vừa.", "Phi thơm hành tím với 2 muỗng canh dầu ăn rồi tắt bếp. Đổ dầu còn nóng vào mắm tôm, khuấy đều cho chín; thêm nước cốt chanh, dùng đũa đánh đến khi nổi bọt và chuyển tím nhạt. Nêm lại mặn–ngọt–chua; thêm ớt, tỏi tùy thích. Ăn với bún đậu hoặc thịt luộc."], "/images/recipes/dipping-sauces/mam-tom-dau-soi-bong.webp"),
  dippingSauce("dipping-whipped-shrimp-paste", "Mắm tôm pha", [
    ["shrimp-paste", 4, "thìa canh"], ["sugar", 2, "thìa canh"], ["kumquat", 3, "thìa canh"], ["cooking-wine", 2, "thìa canh"], ["garlic", 1, "thìa cà phê"], ["chili", 1, "thìa cà phê"], ["oil", 4, "thìa canh"],
  ], ["Cho mắm tôm và đường vào bát, khuấy đến khi đường tan.", "Thêm nước cốt quất, rượu trắng, tỏi băm và ớt băm; trộn đều.", "Đun nóng dầu ăn rồi rót vào bát mắm tôm, vừa rót vừa khuấy đến khi hỗn hợp nổi bông."], "/images/recipes/dipping-sauces/mam-tom-danh-bong.webp"),
  dippingSauce("dipping-kumquat-fish-sauce", "Nước chấm tắc", [
    ["fish-sauce", 2, "thìa canh ăn phở nước mắm"], ["kumquat", 4, "thìa canh ăn phở nước cốt quất"], ["chili", 1, "thìa cà phê ớt bột"], ["seasoned-salt", 1, "thìa canh bột canh gia vị Hoa Hảo"], ["sugar", 2.5, "thìa canh đường"], ["chili-sauce", 2, "thìa canh tương ớt"], ["garlic", 1, "thìa cà phê tỏi băm"],
  ], ["Vắt quất lấy nước cốt, thái lát mỏng 2 quả quất.", "Cho nước mắm, nước cốt quất, ớt bột, bột canh, đường, tương ớt và tỏi băm vào bát.", "Trộn đều các nguyên liệu với nhau rồi thêm lát quất."], "/images/recipes/dipping-sauces/nuoc-cham-cot-quat.webp"),
  dippingSauce("dipping-salt-pepper-lime", "Muối tiêu chanh", [
    ["salt", 1, "thìa canh ăn phở"], ["sugar", 2, "thìa canh ăn phở"], ["pepper", 1, "thìa canh ăn phở"], ["chili", 1, "thìa cà phê bột"], ["lime", 4, "thìa canh ăn phở nước cốt"],
  ], ["Cho muối, đường, hạt tiêu xay và ớt bột vào bát.", "Vắt nước cốt chanh vào bát.", "Trộn thật đều các nguyên liệu."], "/images/recipes/dipping-sauces/muoi-tieu-chanh.webp"),
  dippingSauce("dipping-fried-food-mayo", "Sốt chấm đồ chiên", [
    ["mayonnaise", 100, "g"], ["ketchup", 10, "g"], ["chili-sauce", 10, "g"], ["condensed-milk", 10, "g"], ["cream", 10, "g"],
  ], ["Cho mayonnaise, tương cà, tương ớt, sữa đặc và kem tươi vào bát.", "Trộn đều đến khi sốt sánh mịn, không còn vệt riêng của từng loại.", "Dùng ngay để chấm món chiên; phần còn lại đậy kín và bảo quản lạnh."], "/images/recipes/dipping-sauces/sot-cham-do-chien.webp"),
  dippingSauce("dipping-fermented-pineapple-quick", "Mắm nêm pha nhanh", [
    ["fermented-fish-sauce", 100, "ml mắm nêm"], ["pineapple", 0.5, "quả dứa chín"], ["lemongrass", 2, "cây sả"], ["garlic", 5, "tép tỏi"], ["chili", 1, "quả ớt"], ["sugar", 1, "thìa canh đường"],
  ], ["Băm nhỏ sả, tỏi, ớt và dứa; cho vào máy xay nhỏ.", "Đổ các nguyên liệu đã xay vào nồi, thêm mắm nêm và đường; đun sôi.", "Để nguội rồi cất tủ lạnh, dùng dần để chấm gỏi cuốn hoặc thịt luộc."], "/images/recipes/dipping-sauces/mam-nem-pha-dua.webp"),
  {
    ...dippingSauce("dipping-hoisin-peanut-spring-roll", "Sốt tương đen đậu phộng ăn gỏi cuốn", [
      ["hoisin-sauce", 2, "thìa canh"], ["peanut-butter", 1, "thìa canh"], ["tamarind", 50, "g me chua"], ["peanut", 0.5, "bát con lạc rang giã dập", true], ["msg", 1, "ít bột ngọt", true], ["sugar", 1, "ít đường", true], ["oil", 2, "thìa canh dầu ăn"], ["garlic", 1, "ít tỏi băm"], ["chili", 1, "ít ớt băm", true],
    ], ["Đun me trong nước sôi khoảng 20 phút, lọc bỏ bã lấy nước me.", "Phi thơm tỏi với dầu ăn; thêm tương đen, bơ đậu phộng và nước me, khuấy đều.", "Đun đến khi sốt sôi và sệt lại, nêm đường và bột ngọt tùy khẩu vị. Trộn một nửa lạc rang vào sốt, phần còn lại rắc lên trên; thêm ớt nếu thích."], "/images/recipes/dipping-sauces/hoisin-peanut-spring-roll.webp"),
    source: { type: "website", url: "https://truongnauan.com/hoc-pha-nuoc-cham/", title: "Học pha nước chấm gỏi cuốn — Trường dạy học nấu ăn" },
    instructionReference: recipeSource("https://truongnauan.com/hoc-pha-nuoc-cham/", "Học pha nước chấm gỏi cuốn — Trường dạy học nấu ăn", "exact"),
  },
  {
    ...dippingSauce("dipping-cucumber-peanut", "Nước chấm dưa leo đậu phộng", [
      ["fish-sauce", 2, "thìa canh"], ["sugar", 1.5, "thìa canh"], ["vinegar", 1, "thìa canh"], ["shallot", 1, "củ hành khô"], ["chili", 1, "quả", true], ["cucumber", 1, "quả dưa leo"], ["peanut", 2, "thìa canh lạc rang giã nhỏ"],
    ], ["Khuấy đường với nước mắm và giấm cho tan.", "Thái lát mỏng hành khô, ớt và dưa leo; trộn vào hỗn hợp nước mắm.", "Thêm lạc rang, nếm lại vị chua ngọt rồi dùng chấm bánh gối hoặc các loại bánh chiên."], "/images/recipes/dipping-sauces/cucumber-peanut-dip.webp"),
    source: { type: "website", url: "https://truongnauan.com/hoc-pha-nuoc-cham/", title: "Nước chấm dưa leo đậu phộng — Trường dạy học nấu ăn" },
    instructionReference: recipeSource("https://truongnauan.com/hoc-pha-nuoc-cham/", "Nước chấm dưa leo đậu phộng — Trường dạy học nấu ăn", "exact"),
  },
  {
    ...dippingSauce("dipping-peanut-coconut-satay", "Sốt đậu phộng nước cốt dừa", [
      ["coconut-milk", 300, "ml"], ["peanut-butter", 8, "thìa cà phê"], ["onion", 0.5, "củ hành tây"], ["sugar", 1, "viên đường thốt nốt"], ["chili", 0.5, "thìa cà phê ớt bột", true], ["soy-sauce", 1, "thìa cà phê nước tương"], ["salt", 1, "ít muối", true],
    ], ["Băm nhỏ hành tây.", "Cho nước cốt dừa, bơ đậu phộng, hành tây, đường thốt nốt, ớt bột, nước tương và muối vào nồi.", "Đun lửa vừa đến khi hỗn hợp sôi và hòa quyện; để nguội rồi dùng làm sốt chấm."], "/images/recipes/dipping-sauces/peanut-coconut-satay.webp"),
    source: { type: "website", url: "https://truongnauan.com/hoc-pha-nuoc-cham/", title: "Nước chấm đậu phộng cho bò satay — Trường dạy học nấu ăn" },
    instructionReference: recipeSource("https://truongnauan.com/hoc-pha-nuoc-cham/", "Nước chấm đậu phộng cho bò satay — Trường dạy học nấu ăn", "exact"),
  },
  {
    ...dippingSauce("dipping-fermented-tofu", "Nước chấm chao ăn rau luộc", [
      ["fermented-tofu", 5, "viên chao trắng"], ["chili-sauce", 2, "thìa canh tương ớt"], ["sugar", 2, "thìa canh"], ["oil", 2, "thìa canh"], ["lime", 1, "thìa canh nước cốt chanh"], ["water", 1, "thìa canh"], ["garlic", 1, "ít tỏi băm"], ["chili", 1, "ít ớt băm", true],
    ], ["Tán nhuyễn chao bằng thìa.", "Phi thơm tỏi với dầu ăn; thêm chao, tương ớt, đường và nước, khuấy đến khi sốt sệt lại rồi tắt bếp.", "Để sốt nguội bớt, thêm nước cốt chanh và ớt băm, trộn đều."], "/images/recipes/dipping-sauces/fermented-tofu-dip.webp"),
    source: { type: "website", url: "https://truongnauan.com/hoc-pha-nuoc-cham/", title: "Nước chấm chao ăn rau luộc — Trường dạy học nấu ăn" },
    instructionReference: recipeSource("https://truongnauan.com/hoc-pha-nuoc-cham/", "Nước chấm chao ăn rau luộc — Trường dạy học nấu ăn", "exact"),
  },
  {
    ...dippingSauce("dipping-shrimp-broth-banh-beo", "Nước mắm chấm bánh bèo", [
      ["shrimp", 2, "chén nước luộc tôm"], ["fish-sauce", 1, "thìa canh"], ["salt", 1, "ít muối"], ["sugar", 0.5, "thìa canh"], ["lime", 1, "nước cốt chanh", true], ["garlic", 1, "ít tỏi băm", true], ["chili", 1, "ít ớt", true],
    ], ["Để nguội nước luộc tôm.", "Pha nước luộc tôm với nước mắm, muối và đường, khuấy cho tan.", "Thêm nước cốt chanh, tỏi và ớt theo khẩu vị; nếm lại trước khi dùng."], "/images/recipes/dipping-sauces/banh-beo-fish-sauce.webp"),
    source: { type: "website", url: "https://truongnauan.com/hoc-pha-nuoc-cham/", title: "Nước mắm chấm bánh bèo — Trường dạy học nấu ăn" },
    instructionReference: recipeSource("https://truongnauan.com/hoc-pha-nuoc-cham/", "Nước mắm chấm bánh bèo — Trường dạy học nấu ăn", "exact"),
  },
  {
    ...dippingSauce("dipping-soy-sauce-fried-dough", "Nước tương chấm bột chiên", [
      ["soy-sauce", 4, "muỗng canh"], ["water", 2, "muỗng canh"], ["rice-vinegar", 1, "muỗng canh giấm đỏ hoặc giấm gạo"], ["sugar", 1.5, "muỗng cà phê"], ["coconut-water", 1, "muỗng canh", true], ["chili", 1, "ớt băm", true], ["chili-sauce", 1, "tương ớt hoặc sa tế", true],
    ], ["Cho nước tương, nước lọc, giấm và đường vào chén.", "Khuấy đều đến khi đường tan. Nếm thử; nếu vị chua gắt, thêm chút đường hoặc nước tương.", "Thêm nước dừa tươi nếu muốn vị dịu ngọt hơn. Khi ăn, cho ớt băm, tương ớt hoặc sa tế tùy khẩu vị."], "/images/recipes/dipping-sauces/soy-sauce-fried-dough.webp", "Dùng giấm đỏ (dấm Tiều) để có vị chua dịu kiểu quán Hoa; có thể thay bằng giấm gạo. Ăn kèm đồ chua để cân bằng vị béo của món chiên."),
    source: { type: "website", url: "https://www.bachhoaxanh.com/kinh-nghiem-hay/cach-lam-nuoc-tuong-an-bot-chien-dam-da-1266844", title: "Cách làm nước tương ăn bột chiên đậm đà — Bách hóa XANH" },
    instructionReference: recipeSource("https://www.bachhoaxanh.com/kinh-nghiem-hay/cach-lam-nuoc-tuong-an-bot-chien-dam-da-1266844", "Cách làm nước tương ăn bột chiên đậm đà — Bách hóa XANH", "exact"),
  },
  {
    ...dippingSauce("dipping-nem-nuong-nha-trang", "Sốt nem nướng Nha Trang", [
      ["sticky-rice", 150, "g gạo nếp"], ["ground-pork", 50, "g thịt heo xay"], ["pork-liver", 50, "g gan heo"], ["shrimp", 50, "g tôm bóc vỏ"], ["shallot", 1, "củ hành tím"], ["garlic", 2, "tép tỏi"], ["annatto-oil", 3, "muỗng canh"], ["fish-sauce", 3, "muỗng canh"], ["sugar", 80, "g đường phèn, gia giảm theo khẩu vị"], ["peanut-butter", 3, "muỗng canh"], ["peanut", 30, "g đậu phộng rang giã dập", true], ["salt", 0.5, "muỗng cà phê", true], ["stock-cube", 0.5, "muỗng cà phê hạt nêm", true], ["msg", 0.25, "muỗng cà phê", true], ["water", 1200, "ml, chia lượng để nấu nếp và chỉnh độ sánh"],
    ], ["Vo nếp, ngâm ít nhất 4 giờ rồi để ráo. Nấu nếp với khoảng 700 ml nước ở lửa nhỏ đến khi hạt nở mềm; khuấy định kỳ để không bén đáy.", "Rửa sạch gan, cắt nhỏ. Băm hoặc xay gan, tôm và thịt heo. Băm hành tím và tỏi.", "Đun nóng dầu màu điều, phi thơm hành tím và tỏi. Cho hỗn hợp thịt, gan và tôm vào xào, đảo đến khi chín hoàn toàn.", "Cho nếp mềm vào máy xay cùng một ít nước nấu, xay vừa mịn. Đổ vào nồi thịt, thêm phần nước còn lại từ từ và khuấy đều.", "Nêm nước mắm, đường phèn, muối, hạt nêm và mì chính nếu dùng. Nấu lửa nhỏ 15–20 phút, khuấy thường xuyên đến khi sốt sánh; khuấy bơ đậu phộng vào cuối cùng.", "Nếm lại, chỉnh độ sánh bằng nước nóng nếu cần. Múc ra chén, rắc đậu phộng rang và dùng nóng với nem nướng."], "/images/recipes/dipping-sauces/nem-nuong-nha-trang.webp", "Sốt nếp, thịt, gan và tôm là một kiểu phổ biến; công thức mỗi quán có thể khác nhau. Dầu màu điều tạo sắc cam đỏ, còn lượng đường có thể giảm theo khẩu vị."),
    source: { type: "website", url: "https://nhahanghonghanh.vn/cach-lam-nuoc-cham-nem-nuong/", title: "Nước chấm nem nướng từ nếp và thịt bằm — Nhà hàng Hồng Hạnh" },
    instructionReference: recipeSource("https://nhahanghonghanh.vn/cach-lam-nuoc-cham-nem-nuong/", "Nước chấm nem nướng từ nếp và thịt bằm — Nhà hàng Hồng Hạnh", "exact"),
  },
  {
    ...dippingSauce("dipping-kho-quet", "Kho quẹt tóp mỡ tôm khô", [
      ["pork", 200, "g ba chỉ nhiều mỡ"], ["dried-shrimp", 50, "g tôm khô"], ["shallot", 3, "củ hành tím"], ["garlic", 3, "tép tỏi"], ["fish-sauce", 6, "muỗng canh"], ["sugar", 5, "muỗng canh"], ["water", 5, "muỗng canh"], ["chili", 1, "quả ớt", true], ["pepper", 1, "muỗng cà phê tiêu", true], ["scallion", 2, "nhánh hành lá", true],
    ], ["Ngâm tôm khô trong nước ấm 15–20 phút cho mềm, để ráo. Thái ba chỉ thành hạt lựu; băm hành tím và tỏi.", "Cho ba chỉ vào chảo, thắng lửa vừa đến khi mỡ chảy ra và tóp mỡ vàng. Vớt tóp mỡ ra, chừa lại khoảng 1 muỗng canh mỡ.", "Phi thơm hành tím và tỏi trong phần mỡ còn lại; cho tôm khô vào đảo thơm.", "Hòa nước mắm, đường và nước rồi đổ vào nồi. Thêm ớt và tiêu, đun nhỏ lửa, khuấy thỉnh thoảng đến khi sốt sánh lại.", "Cho tóp mỡ vào đảo đều, rắc hành lá rồi tắt bếp. Dùng chấm rau củ luộc hoặc ăn với cơm nóng."], "/images/recipes/dipping-sauces/kho-quet.webp", "Kho quẹt mặn ngọt đậm vị; nếm trước khi thêm gia vị vì độ mặn của nước mắm khác nhau."),
    source: { type: "website", url: "https://fptshop.com.vn/tin-tuc/dien-may/cach-lam-kho-quet-top-mo-164207", title: "Kho quẹt tóp mỡ tôm khô — FPT Shop" },
    instructionReference: recipeSource("https://fptshop.com.vn/tin-tuc/dien-may/cach-lam-kho-quet-top-mo-164207", "Kho quẹt tóp mỡ tôm khô — FPT Shop", "exact"),
  },
  {
    ...dippingSauce("dipping-banh-can-nha-trang", "Nước chấm bánh căn Nha Trang", [
      ["fish-sauce", 5, "muỗng canh"], ["sugar", 5, "muỗng canh"], ["water", 10, "muỗng canh nước đun sôi để nguội"], ["lime", 2, "muỗng canh nước cốt chanh"], ["garlic", 3, "tép tỏi"], ["chili", 2, "quả ớt", true], ["scallion", 2, "nhánh hành lá"], ["oil", 2, "muỗng canh dầu ăn"], ["mango", 100, "g xoài xanh bào sợi", true],
    ], ["Khuấy tan đường trong nước đun sôi để nguội, sau đó thêm nước mắm và nước cốt chanh.", "Băm nhuyễn tỏi và ớt, cho vào chén nước mắm sau cùng.", "Thái nhỏ hành lá. Làm nóng dầu ăn rồi rưới lên hành để thành mỡ hành.", "Múc nước chấm ra chén, thêm một thìa mỡ hành và xoài xanh bào sợi khi ăn. Nêm lại theo khẩu vị."], "/images/recipes/dipping-sauces/banh-can-nha-trang.webp", "Bánh căn Nha Trang có nhiều kiểu nước chấm theo quán; phiên bản này là nước mắm chua ngọt ăn cùng mỡ hành và xoài xanh."),
    source: { type: "website", url: "https://nuocmamlangchaixua.com/cach-lam-nuoc-mam-banh-can-nha-trang/", title: "Nước mắm bánh căn Nha Trang — Làng Chài Xưa" },
    instructionReference: recipeSource("https://nuocmamlangchaixua.com/cach-lam-nuoc-mam-banh-can-nha-trang/", "Nước mắm bánh căn Nha Trang — Làng Chài Xưa", "exact"),
  },
  {
    ...dippingSauce("dipping-cham-cheo", "Chẩm chéo ướt Tây Bắc", [
      ["mak-khen", 1, "muỗng cà phê"], ["doi-seed", 3, "hạt"], ["chili", 3, "quả ớt tươi"], ["garlic", 2, "tép tỏi"], ["salt", 0.5, "muỗng cà phê"], ["cilantro", 5, "g rau mùi"], ["mint", 5, "g húng lủi", true], ["water", 2, "muỗng canh nước ấm", true], ["lime", 0.5, "quả chanh", true],
    ], ["Rang mắc khén và hạt dổi trên chảo khô ở lửa nhỏ đến khi dậy mùi, để nguội rồi giã hoặc xay mịn.", "Nướng ớt và tỏi trên chảo khô đến khi hơi xém và thơm.", "Giã muối cùng gia vị đã rang, thêm tỏi và ớt nướng, giã thành hỗn hợp sệt.", "Thêm rau mùi và húng lủi thái nhỏ, giã nhẹ cho quyện. Nếu muốn chẩm chéo loãng hơn, thêm nước ấm và vài giọt chanh."], "/images/recipes/dipping-sauces/cham-cheo.webp", "Mắc khén và hạt dổi rang vừa thơm là đủ; rang quá lâu dễ làm gia vị đắng. Dùng ngay khi còn tươi."),
    source: { type: "website", url: "https://www.traveloka.com/vi-vn/explore/culinary/cham-cheo/441632", title: "Chẩm chéo ướt Tây Bắc — Traveloka" },
    instructionReference: recipeSource("https://www.traveloka.com/vi-vn/explore/culinary/cham-cheo/441632", "Chẩm chéo ướt Tây Bắc — Traveloka", "exact"),
  },
  {
    ...dippingSauce("dipping-nem-lui-hue", "Nước lèo chấm nem lụi Huế", [
      ["pork-liver", 100, "g gan heo"], ["ground-pork", 100, "g thịt heo xay"], ["peanut", 50, "g đậu phộng rang"], ["fermented-bean-paste", 2, "muỗng canh tương đậu"], ["garlic", 2, "tép tỏi"], ["shallot", 1, "củ hành tím"], ["oil", 1, "muỗng canh dầu ăn"], ["sugar", 1, "muỗng canh đường"], ["water", 200, "ml nước lọc"], ["chili", 1, "quả ớt", true],
    ], ["Rửa sạch gan, thái nhỏ; giã hoặc xay nhuyễn đậu phộng rang. Băm tỏi và hành tím.", "Phi thơm hành tím, tỏi với dầu. Cho thịt heo xay vào đảo săn, tiếp đến cho gan vào xào chín.", "Thêm tương đậu, đường và nước, khuấy đều rồi nấu lửa nhỏ khoảng 10 phút.", "Cho đậu phộng vào, khuấy đến khi nước lèo sánh. Nếm lại, thêm nước nóng nếu đặc quá hoặc ớt nếu thích cay."], "/images/recipes/dipping-sauces/nem-lui-hue.webp", "Nước lèo Huế sánh béo từ gan, đậu phộng và tương; độ mặn, ngọt có thể điều chỉnh theo loại tương."),
    source: { type: "website", url: "https://govietnam.travel/food/nem-2/nem-lui-hue/", title: "Nước lèo ăn nem lụi Huế — GoVietnam" },
    instructionReference: recipeSource("https://govietnam.travel/food/nem-2/nem-lui-hue/", "Nước lèo ăn nem lụi Huế — GoVietnam", "exact"),
  },
  {
    ...dippingSauce("dipping-mam-ruoc-mango", "Mắm ruốc chấm xoài xanh", [
      ["fermented-shrimp-paste", 2, "muỗng canh mắm ruốc"], ["tamarind", 30, "g me chín"], ["sugar", 3, "muỗng canh đường"], ["water", 100, "ml nước nóng"], ["garlic", 2, "tép tỏi"], ["lemongrass", 1, "cây sả"], ["chili", 1, "quả ớt", true], ["oil", 1, "muỗng canh dầu ăn"], ["mango", 1, "quả xoài xanh để ăn kèm"],
    ], ["Ngâm me với nước nóng, dằm nhuyễn rồi lọc lấy nước cốt, bỏ hạt và xơ.", "Băm nhỏ tỏi, sả và ớt. Phi thơm tỏi, sả với dầu ăn.", "Thêm mắm ruốc, nước cốt me, đường và nước vào chảo, khuấy đều. Nấu lửa nhỏ đến khi sốt sánh nhẹ.", "Nếm lại vị mặn ngọt chua cay, để nguội bớt rồi dùng chấm xoài xanh thái miếng."], "/images/recipes/dipping-sauces/mam-ruoc-xoai.webp", "Mắm ruốc có độ mặn khác nhau giữa các loại; nêm thêm từ từ và dùng muỗng sạch khi lấy."),
    source: { type: "website", url: "https://memart.vn/tin-tuc/blog3/cach-lam-mam-ruoc-an-xoai-vi-cb.html", title: "Mắm ruốc chấm xoài — MeMart" },
    instructionReference: recipeSource("https://memart.vn/tin-tuc/blog3/cach-lam-mam-ruoc-an-xoai-vi-cb.html", "Mắm ruốc chấm xoài — MeMart", "exact"),
  },
  {
    ...dippingSauce("dipping-salted-egg-seafood", "Sốt trứng muối chấm hải sản", [
      ["salted-egg-yolk", 6, "lòng đỏ trứng vịt muối đã nấu chín"], ["butter", 45, "g bơ lạt"], ["milk", 50, "ml sữa tươi không đường"], ["condensed-milk", 1.5, "muỗng canh sữa đặc"], ["sugar", 1, "muỗng cà phê"], ["fish-sauce", 0.5, "muỗng cà phê hoặc nêm muối"], ["cornstarch", 1, "muỗng cà phê"], ["oil", 1, "muỗng canh"], ["curry-leaf", 5, "lá cà ri", true], ["chili", 1, "ít ớt băm", true],
    ], ["Hấp lòng đỏ trứng muối 8–10 phút đến khi chín, rồi nghiền thật mịn bằng nĩa.", "Hòa bột bắp với một ít sữa lạnh. Đun chảy bơ cùng dầu ăn trên lửa nhỏ; nếu dùng, cho lá cà ri và ớt vào phi thơm nhẹ.", "Cho lòng đỏ vào chảo, khuấy đều. Rót phần sữa còn lại và sữa đặc từ từ vào, tiếp tục khuấy để sốt mịn.", "Nêm đường và nước mắm hoặc muối. Nếu muốn sốt sánh hơn, rót từ từ hỗn hợp bột bắp vào, vừa rót vừa khuấy đến độ đặc mong muốn rồi tắt bếp."], "/images/recipes/dipping-sauces/salted-egg-seafood.webp", "Giữ lửa nhỏ để sốt không tách béo; nếu đặc quá, thêm từng ít sữa. Dùng chấm tôm, mực hoặc đồ chiên."),
    source: { type: "website", url: "https://www.bluestone.com.vn/blogs/vao-bep/cach-lam-sot-trung-muoi", title: "Cách làm sốt trứng muối — BlueStone" },
    instructionReference: recipeSource("https://www.bluestone.com.vn/blogs/vao-bep/cach-lam-sot-trung-muoi", "Cách làm sốt trứng muối — BlueStone", "exact"),
  },
  {
    ...dippingSauce("dipping-dry-noodle-hu-tieu-sauce", "Sốt trộn mì khô, hủ tiếu khô", [
      ["garlic", 70, "g tỏi băm (chia 50 g phi giòn và 20 g nấu sốt)"], ["shallot", 20, "g hành tím băm"], ["oil", 120, "ml dầu ăn để phi tỏi"], ["soy-sauce", 4, "muỗng canh"], ["oyster-sauce", 2, "muỗng canh"], ["fish-sauce", 1, "muỗng canh"], ["pepper", 1, "muỗng cà phê"], ["sugar", 2.5, "muỗng canh"], ["msg", 0.5, "muỗng cà phê", true], ["stock-cube", 1, "muỗng cà phê hạt nêm", true], ["water", 4, "muỗng canh"], ["ketchup", 1.5, "muỗng canh"], ["chili-sauce", 1, "muỗng canh"], ["malt-syrup", 1, "muỗng canh mạch nha"],
    ], ["Băm nhuyễn 50 g tỏi. Đun nóng dầu ở lửa vừa, cho tỏi vào phi đến vàng nhạt rồi vớt ngay ra rây; giữ lại dầu tỏi.", "Băm phần tỏi còn lại và hành tím. Khuấy nước tương, dầu hào, nước mắm, tiêu, đường, bột ngọt và hạt nêm (nếu dùng), nước, tương cà và tương ớt trong một bát.", "Cho 2 muỗng canh dầu tỏi vào nồi, phi thơm hành tím và phần tỏi còn lại. Đổ hỗn hợp gia vị vào, đun sôi rồi hạ nhỏ lửa nấu liu riu 5 phút.", "Thêm mạch nha, khuấy tan để sốt sánh lại rồi tắt bếp. Để nguội nếu cất dùng sau.", "Khi ăn, trộn khoảng 1–1½ muỗng canh sốt với một phần mì hoặc hủ tiếu đã trụng; thêm dầu mè, thịt xá xíu, tôm, mực, rau và tỏi phi tùy thích."], "/images/recipes/dipping-sauces/dry-noodle-hu-tieu.webp", "Sốt đậm vị và sánh ngọt nhẹ; bắt đầu với lượng nhỏ khi trộn rồi nêm thêm theo khẩu vị."),
    minutes: 20,
    totalTime: 20,
    servings: 4,
    description: "Sốt tỏi mặn ngọt sánh nhẹ để trộn mì khô hoặc hủ tiếu khô; ảnh là minh họa AI.",
    source: { type: "website", url: "https://www.dienmayxanh.com/vao-bep/cach-lam-sot-tron-mi-kho-hu-tieu-kho-sanh-min-chuan-vi-de-lam-23838", title: "Sốt trộn mì khô, hủ tiếu khô — Điện máy XANH" },
    instructionReference: recipeSource("https://www.dienmayxanh.com/vao-bep/cach-lam-sot-tron-mi-kho-hu-tieu-kho-sanh-min-chuan-vi-de-lam-23838", "Sốt trộn mì khô, hủ tiếu khô — Điện máy XANH", "exact"),
  },
];

export const recipes: Recipe[] = [
  r(
    "carrot-egg",
    "Trứng xào cà rốt",
    "🍳",
    "Món xào",
    "xào",
    15,
    ["egg", "carrot", "oil"],
    ["scallion", "salt"],
    [
      "Đánh trứng với chút muối.",
      "Bào hoặc thái sợi cà rốt, xào mềm với ít dầu.",
      "Đổ trứng vào đảo chín, thêm hành lá nếu có.",
    ],
  ),
  r(
    "tomato-egg",
    "Trứng sốt cà chua",
    "🍅",
    "Món chính",
    "xào",
    20,
    ["egg", "tomato", "oil"],
    ["scallion", "sugar", "salt"],
    [
      "Cắt cà chua múi cau, đánh trứng.",
      "Tráng trứng vừa chín rồi để riêng.",
      "Nấu cà chua mềm với chút nước, nêm vừa ăn, cho trứng vào.",
    ],
  ),
  r(
    "noodle-egg",
    "Mì trứng rau cải",
    "🍜",
    "Món nước",
    "luộc",
    15,
    ["noodle", "egg"],
    ["spinach", "scallion", "salt"],
    [
      "Đun sôi nước và nấu mì theo hướng dẫn trên gói.",
      "Thêm rau cải vào nồi cho vừa chín.",
      "Đập trứng vào nấu chín, nêm vừa ăn.",
    ],
  ),
  r(
    "tofu-tomato",
    "Đậu hũ sốt cà",
    "🍲",
    "Món chính",
    "rim",
    25,
    ["tofu", "tomato"],
    ["scallion", "soy-sauce", "sugar"],
    [
      "Cắt đậu hũ thành miếng vừa ăn.",
      "Nấu cà chua với chút nước đến mềm.",
      "Cho đậu vào rim nhỏ lửa, nêm nước tương.",
    ],
  ),
  r(
    "garlic-greens",
    "Rau cải xào tỏi",
    "🥬",
    "Món xào",
    "xào",
    12,
    ["spinach", "garlic", "oil"],
    ["salt"],
    [
      "Rửa rau, để ráo và cắt vừa ăn.",
      "Phi tỏi với ít dầu.",
      "Cho rau vào xào nhanh, nêm muối.",
    ],
  ),
  r(
    "cabbage-egg",
    "Bắp cải xào trứng",
    "🥬",
    "Món xào",
    "xào",
    18,
    ["cabbage", "egg", "oil"],
    ["scallion", "salt"],
    [
      "Thái bắp cải và đánh tan trứng.",
      "Xào bắp cải với ít dầu đến mềm vừa.",
      "Đẩy rau sang bên, cho trứng vào đảo chín rồi trộn đều.",
    ],
  ),
  r(
    "chicken-carrot",
    "Gà xào cà rốt",
    "🍗",
    "Món chính",
    "xào",
    25,
    ["chicken", "carrot", "oil"],
    ["garlic", "soy-sauce"],
    [
      "Thái gà và cà rốt miếng mỏng.",
      "Xào gà đến khi chín hoàn toàn.",
      "Thêm cà rốt và chút nước tương, đảo mềm.",
    ],
  ),
  r(
    "pork-cabbage",
    "Heo xào bắp cải",
    "🥩",
    "Món xào",
    "xào",
    25,
    ["pork", "cabbage", "oil"],
    ["garlic", "fish-sauce"],
    [
      "Thái mỏng thịt và bắp cải.",
      "Xào thịt đến chín hoàn toàn.",
      "Thêm bắp cải, nêm nước mắm và đảo chín tới.",
    ],
  ),
  r(
    "beef-tomato",
    "Bò xào cà chua",
    "🥩",
    "Món chính",
    "xào",
    20,
    ["beef", "tomato", "oil"],
    ["garlic", "scallion"],
    [
      "Thái bò mỏng, cà chua múi cau.",
      "Xào bò nhanh trên chảo nóng đến chín theo ý muốn.",
      "Thêm cà chua và đảo mềm, nêm vừa ăn.",
    ],
  ),
  r(
    "shrimp-greens",
    "Tôm xào rau cải",
    "🦐",
    "Món xào",
    "xào",
    18,
    ["shrimp", "spinach", "oil"],
    ["garlic", "salt"],
    [
      "Sơ chế tôm và rửa rau.",
      "Xào tôm đến khi chuyển màu và chín hoàn toàn.",
      "Thêm rau, đảo nhanh đến khi vừa mềm.",
    ],
  ),
  r(
    "pumpkin-soup",
    "Canh bí đỏ",
    "🎃",
    "Món nước",
    "nấu canh",
    30,
    ["pumpkin", "salt"],
    ["scallion", "pork"],
    [
      "Gọt bí đỏ, cắt miếng vừa ăn.",
      "Nấu bí trong nước đến mềm.",
      "Nêm muối, thêm hành lá nếu có.",
    ],
  ),
  r(
    "potato-soup",
    "Canh khoai tây cà rốt",
    "🥣",
    "Món nước",
    "nấu canh",
    30,
    ["potato", "carrot", "salt"],
    ["scallion", "pork"],
    [
      "Cắt khoai tây và cà rốt miếng vừa.",
      "Nấu trong nồi nước đến mềm.",
      "Nêm muối, thêm hành lá.",
    ],
  ),
  r(
    "bread-egg",
    "Bánh mì trứng",
    "🍞",
    "Món ăn nhẹ",
    "áp chảo",
    12,
    ["bread", "egg", "oil"],
    ["tomato"],
    [
      "Chiên trứng với ít dầu.",
      "Nướng hoặc áp chảo bánh mì cho nóng.",
      "Kẹp trứng và cà chua thái lát nếu có.",
    ],
  ),
  r(
    "cucumber-salad",
    "Dưa leo trộn chua ngọt",
    "🥒",
    "Món ăn nhẹ",
    "trộn",
    10,
    ["cucumber", "lime"],
    ["sugar", "chili", "fish-sauce"],
    [
      "Thái dưa leo lát mỏng.",
      "Pha nước cốt chanh với chút đường và muối.",
      "Trộn đều, để vài phút cho thấm.",
    ],
  ),
  r(
    "fried-rice",
    "Cơm rang trứng",
    "🍚",
    "Món chính",
    "rang",
    15,
    ["rice", "egg", "oil"],
    ["scallion", "carrot", "soy-sauce"],
    [
      "Đánh trứng, thái nhỏ rau củ nếu dùng.",
      "Tráng trứng và để riêng.",
      "Rang cơm với ít dầu, cho trứng vào đảo đều.",
    ],
  ),
  r(
    "garlic-noodle",
    "Mì xào rau cải",
    "🍜",
    "Món xào",
    "xào",
    18,
    ["noodle", "spinach", "oil"],
    ["garlic", "soy-sauce"],
    [
      "Luộc mì vừa chín, để ráo.",
      "Xào tỏi với ít dầu rồi thêm rau.",
      "Cho mì vào đảo đều với nước tương.",
    ],
  ),
  r(
    "glass-noodle-stir",
    "Miến xào rau củ",
    "🍜",
    "Món xào",
    "xào",
    20,
    ["glass-noodle", "carrot", "bean-sprout", "oil"],
    ["egg", "scallion", "soy-sauce"],
    [
      "Ngâm miến đến mềm rồi để ráo.",
      "Xào cà rốt, thêm miến và chút nước.",
      "Cho giá đỗ vào đảo nhanh, nêm nước tương.",
    ],
  ),
  r(
    "glass-noodle-soup",
    "Miến nước rau củ",
    "🍲",
    "Món nước",
    "nấu canh",
    20,
    ["glass-noodle", "carrot", "bean-sprout"],
    ["quail-egg", "scallion", "salt"],
    [
      "Nấu cà rốt trong nồi nước đến mềm vừa.",
      "Thêm miến đã ngâm, nấu chín.",
      "Cho giá vào cuối cùng, nêm muối.",
    ],
  ),
  r(
    "carrot-salad",
    "Cà rốt trộn chanh",
    "🥕",
    "Món ăn nhẹ",
    "trộn",
    10,
    ["carrot", "lime"],
    ["sugar", "peanut"],
    [
      "Bào cà rốt thành sợi mảnh.",
      "Trộn nước cốt chanh với chút đường.",
      "Rưới lên cà rốt, thêm đậu phộng nếu có.",
    ],
  ),
  r(
    "mushroom-egg",
    "Nấm xào trứng",
    "🍄",
    "Món xào",
    "xào",
    15,
    ["mushroom", "egg", "oil"],
    ["scallion", "salt"],
    [
      "Rửa nhanh nấm và thái lát.",
      "Xào nấm đến khi mềm, bớt nước.",
      "Cho trứng đã đánh vào đảo chín.",
    ],
  ),
  r(
    "tofu-greens",
    "Đậu hũ xào rau cải",
    "🥬",
    "Món xào",
    "xào",
    18,
    ["tofu", "spinach", "oil"],
    ["garlic", "soy-sauce"],
    [
      "Cắt đậu hũ thành miếng vừa.",
      "Áp chảo đậu hũ với ít dầu.",
      "Thêm rau cải, tỏi và nước tương, đảo chín.",
    ],
  ),
  r(
    "shrimp-tomato",
    "Tôm rim cà chua",
    "🦐",
    "Món chính",
    "rim",
    20,
    ["shrimp", "tomato"],
    ["garlic", "fish-sauce"],
    [
      "Sơ chế tôm, cắt cà chua.",
      "Nấu cà chua mềm trong chảo.",
      "Thêm tôm, rim đến khi chín hoàn toàn.",
    ],
  ),
  r(
    "fish-boil",
    "Cá hấp gừng hành",
    "🐟",
    "Món hấp",
    "hấp",
    25,
    ["fish"],
    ["scallion", "ginger", "salt"],
    [
      "Làm sạch cá, khứa nhẹ thân.",
      "Đặt cá lên đĩa, thêm hành và gừng nếu có.",
      "Hấp đến khi thịt cá chín đục và tách thớ.",
    ],
  ),
  r(
    "potato-egg",
    "Khoai tây xào trứng",
    "🥔",
    "Món xào",
    "xào",
    20,
    ["potato", "egg", "oil"],
    ["scallion", "salt"],
    [
      "Thái khoai tây lát mỏng, luộc sơ cho nhanh chín.",
      "Xào khoai với ít dầu đến mềm.",
      "Thêm trứng đánh tan và đảo chín.",
    ],
  ),
  r(
    "tomato-soup",
    "Canh cà chua trứng",
    "🍅",
    "Món nước",
    "nấu canh",
    15,
    ["tomato", "egg"],
    ["scallion", "salt"],
    [
      "Đun sôi nước, cho cà chua vào nấu mềm.",
      "Từ từ rót trứng đã đánh, khuấy nhẹ.",
      "Nêm muối và rắc hành lá.",
    ],
  ),
  r(
    "coconut-pumpkin",
    "Bí đỏ nấu nước cốt dừa",
    "🥥",
    "Món chính",
    "nấu",
    25,
    ["pumpkin", "coconut-milk"],
    ["sugar", "salt"],
    [
      "Cắt bí đỏ miếng vừa.",
      "Nấu bí với nước đến mềm.",
      "Thêm nước cốt dừa, nêm nhẹ và đun thêm vài phút.",
    ],
  ),
  r(
    "peanut-noodle",
    "Mì trộn đậu phộng",
    "🥜",
    "Món khô",
    "trộn",
    15,
    ["noodle", "peanut", "soy-sauce"],
    ["lime", "chili"],
    [
      "Luộc mì chín, để ráo.",
      "Giã nhỏ đậu phộng.",
      "Trộn mì với nước tương, chanh và đậu phộng.",
    ],
  ),
  r(
    "cabbage-soup",
    "Canh bắp cải",
    "🥬",
    "Món nước",
    "nấu canh",
    20,
    ["cabbage", "salt"],
    ["pork", "scallion"],
    [
      "Thái bắp cải vừa ăn.",
      "Nấu trong nồi nước đến mềm.",
      "Nêm muối, thêm hành lá.",
    ],
  ),
  r(
    "egg-steam",
    "Trứng hấp mềm",
    "🥚",
    "Món hấp",
    "hấp",
    18,
    ["egg", "salt"],
    ["scallion"],
    [
      "Đánh trứng với nước ấm theo tỷ lệ khoảng 1:1.5.",
      "Lọc hỗn hợp vào chén chịu nhiệt.",
      "Hấp lửa nhỏ đến khi trứng đông mềm.",
    ],
  ),
  r(
    "potato-mash",
    "Khoai tây nghiền bơ",
    "🥔",
    "Món ăn nhẹ",
    "luộc",
    25,
    ["potato", "butter"],
    ["milk", "salt"],
    [
      "Gọt khoai, cắt miếng và luộc mềm.",
      "Nghiền khoai khi còn nóng.",
      "Trộn bơ, thêm chút sữa và muối nếu có.",
    ],
  ),
  r(
    "corn-egg",
    "Bắp xào trứng",
    "🌽",
    "Món xào",
    "xào",
    15,
    ["corn", "egg", "oil"],
    ["scallion", "salt"],
    [
      "Tách hạt bắp, đánh trứng.",
      "Xào bắp với ít dầu đến mềm.",
      "Thêm trứng vào đảo chín, nêm vừa ăn.",
    ],
  ),
  r(
    "pasta-tomato",
    "Mì Ý sốt cà chua",
    "🍝",
    "Món chính",
    "luộc",
    25,
    ["pasta", "tomato"],
    ["garlic", "oil", "cheese"],
    [
      "Luộc mì theo hướng dẫn trên bao bì.",
      "Nấu cà chua với tỏi và chút dầu thành sốt.",
      "Trộn mì với sốt, nêm vừa ăn.",
    ],
  ),
  r(
    "chicken-soup",
    "Canh gà rau củ",
    "🍲",
    "Món nước",
    "nấu canh",
    35,
    ["chicken", "carrot", "potato"],
    ["onion", "salt"],
    [
      "Cắt gà và rau củ miếng vừa.",
      "Nấu gà trong nồi nước đến chín hoàn toàn.",
      "Thêm rau củ, nấu mềm và nêm muối.",
    ],
  ),
  r(
    "shrimp-noodle",
    "Mì nước tôm",
    "🍜",
    "Món nước",
    "nấu canh",
    20,
    ["noodle", "shrimp"],
    ["spinach", "scallion", "salt"],
    [
      "Nấu mì trong nước sôi.",
      "Thêm tôm và nấu đến khi chín hoàn toàn.",
      "Cho rau vào cuối cùng, nêm vừa ăn.",
    ],
  ),
  r(
    "rice-cooker-cheese-flan",
    "Bánh flan phô mai nồi cơm điện",
    "🍮",
    "Món tráng miệng",
    "hấp",
    35,
    ["egg", "condensed-milk", "milk", "cheese", "sugar"],
    ["vanilla", "lime", "butter"],
    ["Nấu caramel đường, đổ vào khuôn.", "Pha trứng sữa, lọc mịn rồi chia vào khuôn.", "Hấp cách thủy trong nồi cơm điện đến khi flan vừa đông; làm lạnh trước khi ăn."],
  ),
  r(
    "rice-cooker-yogurt-sponge",
    "Bánh bông lan sữa chua nồi cơm điện",
    "🍰",
    "Món tráng miệng",
    "nướng nồi cơm điện",
    55,
    ["egg", "flour", "cornstarch", "yogurt", "milk", "sugar"],
    ["vanilla", "lime", "oil", "salt"],
    ["Tách lòng trắng và lòng đỏ trứng.", "Trộn lòng đỏ với sữa chua, sữa, dầu và bột đã rây.", "Đánh bông lòng trắng với đường, fold nhẹ vào bột rồi nấu theo chu kỳ nồi cơm điện đến khi bánh chín."],
  ),
  r(
    "air-fryer-honey-chicken-feet",
    "Chân gà nướng mật ong nồi chiên không dầu",
    "🍗",
    "Món ăn vặt",
    "nướng nồi chiên không dầu",
    260,
    ["chicken-foot", "honey", "oil", "oyster-sauce", "shrimp-satay", "bbq-sauce", "lemongrass", "salt"],
    [],
    ["Làm sạch chân gà, cắt móng và rạch nhẹ để gia vị thấm.", "Ướp chân gà với sả, dầu hào, sa tế tôm và sốt thịt nướng trong ngăn mát 3–4 giờ.", "Nướng trong nồi chiên không dầu ở 160°C, lật và quét mật ong theo từng lượt đến khi chín vàng."],
  ),
  r(
    "air-fryer-lemon-butter-salmon",
    "Cá hồi nướng giấy bạc sốt bơ tỏi chanh",
    "🐟",
    "Món chính",
    "nướng nồi chiên không dầu",
    35,
    ["salmon", "garlic", "butter", "oyster-sauce", "lime"],
    ["mixed-herbs", "cooking-wine", "salt", "sugar", "pepper"],
    ["Thấm khô cá hồi, ướp muối, tiêu và lá thơm.", "Nướng cá gói giấy bạc trong nồi chiên không dầu.", "Nấu sốt bơ tỏi chanh riêng, rưới lên cá trước khi ăn."],
  ),
  r(
    "air-fryer-sweet-potato-cheese-sticks",
    "Bánh khoai lang que nhân phô mai nồi chiên không dầu",
    "🍠",
    "Món ăn vặt",
    "nướng nồi chiên không dầu",
    50,
    ["sweet-potato", "rice-flour", "egg", "sugar", "margarine"],
    ["cheese"],
    ["Gọt khoai lang, hấp chín rồi nghiền nhuyễn.", "Trộn khoai với bột gạo, đường, bơ thực vật và trứng đến khi thành khối dẻo.", "Cắt phô mai thành thanh nhỏ. Lấy từng phần bột bọc quanh phô mai, miết kín và tạo hình que.", "Lót giấy nến trong nồi chiên. Nướng ở 180°C trong 10 phút, lật mặt rồi nướng thêm khoảng 5 phút đến khi vàng; để nguội bớt trước khi ăn."],
  ),
  r(
    "rice-cooker-hainanese-chicken-rice",
    "Cơm gà Hải Nam nấu bằng nồi cơm điện",
    "🍗",
    "Món chính",
    "nấu nồi cơm điện",
    70,
    ["chicken", "rice", "shallot", "ginger", "ginger-root", "salt", "rock-sugar", "pandan-leaf"],
    ["water"],
    ["Rửa sạch gà và để ráo. Bóc vỏ hành tím, thái lát gừng; vo gạo.", "Cho gà vào nồi cơm điện cùng hành tím, gừng, nghệ, muối, đường phèn và nước vừa đủ. Chọn chế độ nấu nhanh khoảng 40 phút; kiểm tra phần thịt dày nhất đã chín hoàn toàn.", "Vớt gà ra để nguội rồi chặt miếng vừa ăn. Giữ lại nước luộc gà trong nồi.", "Cho gạo đã vo và lá dứa vào nồi nước dùng, nấu theo chế độ cơm mềm hoặc chế độ nấu cơm phù hợp với nồi.", "Xới cơm ra đĩa, xếp gà lên trên. Dùng kèm rau và nước chấm tùy thích."],
  ),
  {
    ...r("snack-banh-trang-tron-tay-ninh", "Bánh tráng trộn Tây Ninh", "🥭", "Món ăn vặt", "trộn", 50,
      ["rice-paper", "mango", "quail-egg", "beef-jerky", "squid", "rice-paddy-herb", "shrimp-salt", "kumquat", "shrimp-satay", "garlic", "shallot", "oil", "salt", "dried-shrimp", "peanut"], [],
      ["Sơ chế: cắt bánh tráng thành miếng vừa ăn; gọt xoài xanh rồi bào sợi. Nhặt, rửa và để ráo rau răm rồi cắt khúc. Bóc vỏ hành tím, thái lát mỏng; bóc tỏi và băm nhuyễn. Xé khô bò, khô mực thành sợi vừa ăn; rửa trứng cút và chuẩn bị các gia vị.", "Phi hành tím: dùng chảo sạch, cho khoảng 5 muỗng canh (75 ml) dầu ăn, đun lửa vừa. Khi dầu nóng, cho hành tím đã thái vào, dàn đều và đảo thường xuyên khoảng 7–10 phút đến khi thơm, vừa ngả vàng thì vớt ra chén. Hành còn tiếp tục sậm màu sau khi vớt nên đừng đợi vàng đậm mới tắt bếp. Để hành ráo dầu cho giòn.", "Phi tỏi: cho thêm khoảng 5 muỗng canh (75 ml) dầu vào chảo, đun lửa vừa đến khi dầu nóng lăn tăn. Cho tỏi băm vào, đảo đều khoảng 2–4 phút đến khi tỏi vàng thơm thì vớt ngay ra chén; canh sát vì tỏi nhỏ dễ cháy.", "Luộc trứng cút: đun nồi nước sôi, nhẹ nhàng thả trứng vào và luộc khoảng 4–5 phút tính từ lúc nước sôi lại. Vớt trứng ngâm nước lạnh cho nguội rồi bóc vỏ.", "Rang đậu phộng: rang đậu trên chảo khô với lửa nhỏ khoảng 8–12 phút, đảo liên tục đến khi thơm và vỏ bong; để nguội rồi chà bỏ vỏ, giã dập. Có thể dùng đậu phộng rang sẵn để rút ngắn thời gian.", "Trộn lần đầu: cho bánh tráng vào thau, thêm nước cốt 2 trái tắc và 2 muỗng cà phê muối tôm. Trộn nhanh để bánh thấm đều nhưng không bị ướt nhũn.", "Hoàn tất: thêm xoài, rau răm, khô bò, khô mực, tỏi phi, hành phi, đậu phộng, ruốc sấy và 4 muỗng cà phê dầu sa tế; trộn đều. Nếm rồi điều chỉnh muối tôm hoặc tắc, sau cùng cho trứng cút vào đảo nhẹ và dùng ngay."],
      ),
    imageUrl: "/images/recipes/snacks/banh-trang-tron-tay-ninh.webp", servings: 2,
    ingredients: measured(["rice-paper", 100, "g"], ["mango", 0.5, "quả xoài xanh"], ["quail-egg", 10, "quả"], ["dried-shrimp", 2, "muỗng cà phê ruốc sấy"], ["beef-jerky", 50, "g khô bò"], ["squid", 50, "g khô mực"], ["rice-paddy-herb", 50, "g rau răm"], ["shrimp-salt", 2, "muỗng cà phê"], ["kumquat", 2, "quả"], ["shrimp-satay", 4, "muỗng cà phê dầu sa tế"], ["garlic", 5, "tép"], ["shallot", 5, "củ"], ["oil", 150, "ml, chia để phi hành và tỏi"], ["salt", 1, "ít"], ["peanut", 100, "g đậu phộng rang"]),
    source: { type: "website", url: "https://kinhdofood.com/cach-lam-banh-trang-tron-tay-ninh/", title: "Cách làm bánh tráng trộn Tây Ninh — Kinh Đô Food" },
    instructionReference: recipeSource("https://kinhdofood.com/cach-lam-banh-trang-tron-tay-ninh/", "Cách làm bánh tráng trộn Tây Ninh — Kinh Đô Food", "exact"),
  },
  {
    ...r("snack-banh-trang-mo-hanh", "Bánh tráng trộn mỡ hành", "🫓", "Món ăn vặt", "trộn", 20,
      ["rice-paper", "scallion", "shallot", "oil", "shrimp-salt"], ["dried-shrimp", "peanut"],
      ["Cắt bánh tráng thành miếng vuông vừa ăn. Thái nhỏ hành lá, thái mỏng hành tím.", "Phi hành tím với một ít dầu ở lửa nhỏ đến khi vàng nhạt, vớt ra để ráo.", "Đun nóng phần dầu còn lại đến khi sôi lăn tăn rồi tắt bếp. Rưới dầu nóng lên hành lá, khuấy đều để làm mỡ hành.", "Cho bánh tráng vào tô, thêm muối tôm, mỡ hành và hành phi. Trộn đều; rắc tôm khô hoặc đậu phộng nếu thích và dùng ngay."],
      ),
    imageUrl: "/images/recipes/snacks/banh-trang-mo-hanh.webp", servings: 2,
    ingredients: measured(["rice-paper", 100, "g"], ["scallion", 2, "nhánh"], ["shallot", 2, "củ"], ["oil", 4, "muỗng canh"], ["shrimp-salt", 1, "muỗng cà phê"], ["dried-shrimp", 10, "g", true], ["peanut", 10, "g", true]),
    source: { type: "website", url: "https://hayan.vn/vao-bep/3-cach-lam-banh-trang-tron-mo-hanh-an-vat-sieu-ngon-de-lam-tai-nha-p8996.html", title: "Bánh tráng trộn mỡ hành — HAY ĂN" },
    instructionReference: recipeSource("https://hayan.vn/vao-bep/3-cach-lam-banh-trang-tron-mo-hanh-an-vat-sieu-ngon-de-lam-tai-nha-p8996.html", "Bánh tráng trộn mỡ hành — HAY ĂN", "exact"),
  },
  {
    ...r("snack-banh-trang-cuon-scallion-oil", "Bánh tráng cuốn mỡ hành sốt muối tôm", "🌯", "Món ăn vặt", "cuốn", 25,
      ["rice-paper", "shrimp-salt", "sugar", "lime", "chili-sauce", "water", "scallion", "oil"], ["dried-shrimp", "peanut", "shallot", "stock-cube"],
      ["Pha sốt muối tôm: cho muối tôm, 3–5 muỗng đường, nước cốt 1 quả chanh, tương ớt và một ít nước lọc vào nồi nhỏ. Đun lửa vừa, khuấy liên tục đến khi đường tan và sốt hơi sánh; nếm lại, gia giảm đường hoặc nước tùy khẩu vị rồi tắt bếp.", "Làm mỡ hành: cắt nhỏ hành lá cho vào chén. Đun nóng 2–3 muỗng canh dầu ăn rồi rưới lên hành, thêm một nhúm hạt nêm và chút đường nếu thích, trộn đều. Có thể quay chén hành với dầu trong lò vi sóng 30–45 giây.", "Trải một miếng bánh tráng hơi dày lên thớt sạch. Quét hoặc vẩy một ít nước lên mặt sau để bánh mềm vừa đủ cuộn; đừng làm ướt quá để bánh không rách.", "Lật mặt bánh lại. Phết sốt muối tôm lên khoảng 1/3 mặt bánh; dàn mỡ hành lên 2/3 còn lại. Nếu thích, rắc thêm tóp mỡ, ruốc hoặc hành phi. Cuộn từ phía có mỡ hành về phía có sốt để phần nhân được cuộn gọn bên trong.", "Dùng dao sắc cắt cuộn thành khoanh vừa ăn và thưởng thức ngay khi bánh còn mềm dẻo."],
      ),
    imageUrl: "/images/recipes/snacks/banh-trang-cuon-mo-hanh-v2.webp", servings: 2,
    ingredients: measured(["rice-paper", 3, "miếng bánh tráng loại hơi dày"], ["shrimp-salt", 1, "muỗng"], ["sugar", 4, "muỗng, gia giảm 3–5 muỗng"], ["lime", 1, "quả, lấy nước cốt"], ["chili-sauce", 1, "thìa tương ớt"], ["water", 1, "ít nước lọc"], ["scallion", 3, "nhánh"], ["oil", 2.5, "muỗng canh"], ["stock-cube", 1, "nhúm hạt nêm", true], ["sugar", 0.5, "chút đường cho mỡ hành", true], ["dried-shrimp", 10, "g ruốc", true], ["shallot", 1, "ít hành phi", true]),
    source: { type: "website", url: "https://cookpad.com/vn/cong-thuc/25061927", title: "Bánh Tráng Cuốn Mỡ Hành — Cookpad" },
    instructionReference: recipeSource("https://cookpad.com/vn/cong-thuc/25061927", "Bánh Tráng Cuốn Mỡ Hành — Cookpad", "exact"),
  },
  {
    ...r("snack-banh-trang-cha-bong-tep-kho", "Bánh tráng chà bông sa tế tép sấy", "🦐", "Món ăn vặt", "trộn", 15,
      ["rice-paper", "oil", "shrimp-salt", "shrimp-satay", "pork"], ["shallot", "dried-shrimp"],
      ["Chuẩn bị bánh: lấy 4–5 miếng bánh tráng dai, xếp chồng lên nhau rồi bẻ thành vài đoạn nhỏ để dễ cắt. Dùng kéo cắt thành miếng vuông khoảng 3–4 cm, cho vào một tô lớn, khô. Không làm ướt bánh ở bước này.", "Pha gia vị áo bánh: trong chén nhỏ, khuấy 1–2 muỗng cà phê dầu ăn (hoặc mỡ hành) với 1 muỗng cà phê muối tôm và 1 muỗng cà phê sa tế đến khi thành hỗn hợp đỏ cam đồng nhất. Nếm một giọt, nếu muốn cay hơn thì thêm một ít sa tế; nếu sa tế đã mặn, đừng thêm muối.", "Áo gia vị: rưới khoảng một nửa hỗn hợp lên bánh tráng, dùng tay sạch có mang găng hoặc đũa đảo từ dưới lên. Rưới nốt phần còn lại và đảo/xóc thêm 1–2 phút, tách các miếng đang dính vào nhau. Bánh đạt khi từng miếng có lớp dầu mỏng, màu đều và không đọng sốt ở đáy tô. Có thể cho bánh và sốt vào túi thực phẩm sạch, chừa khoảng trống rồi xóc nhẹ thay cho trộn bằng tay.", "Chọn độ mềm: ăn kiểu khô giòn thì bỏ qua bước thêm nước. Nếu thích bánh mềm dẻo, dùng nước đã đun sôi để nguội; xịt hoặc rưới từng 1 muỗng cà phê quanh tô rồi xóc 20–30 giây. Chờ khoảng nửa phút cho bánh hút nước rồi thử một miếng. Chỉ thêm tiếp từng ít một đến khi bánh vừa mềm; tối đa khoảng 2 muỗng canh cho mẻ này, không đổ hết cùng lúc vì bánh dễ nhão và dính cục.", "Thêm topping sau cùng: cho 1 muỗng canh chà bông heo và 1 muỗng cà phê hành phi vào, đảo nhẹ để chà bông không bị vụn. Nếu dùng tép sấy, thêm khoảng 1 muỗng cà phê (hoặc tùy thích) rồi trộn thêm một lần; không cần ngâm tép vì sẽ mất độ giòn.", "Nếm thử một miếng. Thiếu cay thì thêm chút sa tế; thiếu vị mặn thì rắc từng nhúm nhỏ muối tôm rồi trộn lại. Dọn ăn ngay để hành phi, tép sấy còn thơm giòn. Nếu đã thêm nước, không để dành vì bánh nhanh mềm và topping mất độ giòn."],
      ),
    imageUrl: "/images/recipes/snacks/banh-trang-cha-bong-tep-kho.webp", servings: 2,
    required: ["rice-paper", "oil", "shrimp-salt", "shrimp-satay", "shallot", "pork"], optional: ["dried-shrimp", "water"],
    ingredients: measured(["rice-paper", 5, "miếng"], ["oil", 1.5, "muỗng cà phê"], ["shrimp-salt", 1, "muỗng cà phê"], ["shrimp-satay", 1, "muỗng cà phê"], ["shallot", 1, "muỗng cà phê hành phi"], ["pork", 1, "muỗng canh chà bông heo"], ["dried-shrimp", 1, "muỗng cà phê tép sấy khô", true], ["water", 2, "muỗng canh nước đun sôi để nguội, chỉ dùng nếu muốn bánh mềm", true]),
    source: { type: "website", url: "https://fptshop.com.vn/tin-tuc/dien-may/cach-lam-banh-trang-cha-bong-171343", title: "Cách làm bánh tráng chà bông sa tế — FPT Shop" },
    instructionReference: recipeSource("https://hayan.vn/vao-bep/cach-lam-banh-trang-sa-te-long-an-dac-san-mien-tay-an-la-ghien-p6337.html", "Bánh tráng sa tế Long An, có tép sấy — HAY ĂN", "similar"),
  },
  ...dimSumRecipes,
  ...tetRecipes,
  banhNgheGoCong,
  ...dippingSauceRecipes,
];

// Source-backed recipes: quantities and steps are adapted for the app's pantry
// ingredient model. Similar recipes are retained as research metadata but are
// not exposed as a source link for a different dish.
const sourcedRecipeData: Record<string, {
  name?: string;
  source?: RecipeSource;
  servings: number | null;
  preparationTime: number;
  cookingTime: number;
  difficulty: string;
  ingredients: RecipeIngredient[];
  steps: string[];
  stepDurations?: (number | null)[];
  equipment?: string[];
  tips?: string[];
}> = {
  "tomato-egg": {
    name: "Trứng xào cà chua",
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/cach-lam-trung-xao-ca-chua-mon-an-don-gian-nhung-cuc-ngon-11549", "Trứng xào cà chua — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 15, cookingTime: 10, difficulty: "Dễ",
    ingredients: measured(["egg", 2, "quả"], ["tomato", 2, "quả"], ["shallot", 2, "củ"], ["scallion", 1, "nhánh", true], ["fish-sauce", 1, "muỗng cà phê"], ["stock-cube", 1, "muỗng cà phê", true], ["oil", 0.5, "muỗng canh"], ["salt", 0.25, "muỗng cà phê", true]),
    steps: ["Đánh tan trứng với nước mắm và hạt nêm nếu dùng. Cắt cà chua hạt lựu, hành tím băm nhỏ.", "Phi hành tím với dầu nóng đến thơm. Cho cà chua vào xào khoảng 2–3 phút cho mềm và ra sốt.", "Đổ trứng vào chảo, đảo nhẹ đến khi trứng vừa chín. Nêm lại vừa ăn, thêm hành lá nếu có và dùng nóng."],
  },
  "tofu-tomato": {
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/cach-lam-dau-hu-sot-ca-chua-chay-don-gian-de-lam-cho-bua-com-10227", "Đậu hũ sốt cà chua chay — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 20, cookingTime: 15, difficulty: "Dễ",
    ingredients: measured(["tofu", 3, "miếng"], ["tomato", 2, "quả"], ["oil", 2, "muỗng canh"], ["salt", 0.5, "muỗng cà phê"], ["sugar", 1, "muỗng cà phê", true], ["scallion", 1, "nhánh", true]),
    steps: ["Cắt đậu hũ thành miếng vừa ăn. Rửa cà chua rồi cắt múi cau hoặc hạt lựu.", "Áp chảo hoặc chiên đậu với một phần dầu đến khi vàng nhẹ hai mặt, gắp ra.", "Dùng phần dầu còn lại xào cà chua đến mềm, thêm một ít nước và nêm muối, đường vừa khẩu vị.", "Cho đậu vào rim nhỏ lửa 5–7 phút để thấm sốt. Rắc hành lá nếu có và dùng nóng."],
    tips: ["Nguồn dùng đậu hũ chiên sẵn và gia vị chay; công thức trong app giữ cách nêm đơn giản, có thể dùng đậu hũ trắng áp chảo."],
  },
  "tomato-soup": {
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/cach-nau-canh-ca-chua-trung-ngon-dung-dieu-khong-bi-tanh-don-10696", "2 cách nấu canh cà chua trứng (canh mây) — Điện máy XANH", "exact"),
    servings: 1, preparationTime: 5, cookingTime: 20, difficulty: "Dễ",
    ingredients: measured(["egg", 2, "quả"], ["tomato", 1, "quả"], ["shallot", 2, "củ"], ["water", 500, "ml"], ["scallion", 1, "nhánh", true], ["fish-sauce", 1, "muỗng cà phê"], ["oil", 0.5, "muỗng canh"], ["salt", 0.5, "muỗng cà phê"], ["stock-cube", 1, "muỗng cà phê", true]),
    steps: ["Đánh trứng với nước mắm và một ít hạt nêm. Cà chua cắt múi cau, hành tím thái lát, hành lá cắt nhỏ.", "Phi hành tím với dầu khoảng 30 giây. Cho cà chua vào xào khoảng 2 phút cho mềm, thêm 500 ml nước và đun sôi.", "Nêm muối và hạt nêm, rót trứng thành dòng mảnh rồi khuấy nhẹ một chiều để tạo vân. Nấu đến khi trứng vừa chín, thêm hành lá và tắt bếp."],
    tips: ["Nguồn ghi khẩu phần 1 tô; lượng gia vị nên nêm từ ít rồi điều chỉnh theo khẩu vị."],
  },
  "potato-soup": {
    name: "Canh khoai tây cà rốt thịt băm",
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/cach-nau-canh-khoai-tay-ca-rot-thit-bam-ngon-ngot-day-dinh-11591", "Canh khoai tây cà rốt thịt băm — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 10, cookingTime: 30, difficulty: "Dễ",
    ingredients: measured(["ground-pork", 200, "g"], ["potato", 3, "củ"], ["carrot", 1, "củ nhỏ"], ["shallot", 1, "củ nhỏ"], ["water", 1000, "ml"], ["scallion", 2, "nhánh", true], ["cilantro", 2, "nhánh", true], ["oil", 1, "muỗng canh"], ["salt", 0.5, "muỗng cà phê"], ["stock-cube", 1, "muỗng cà phê", true], ["pepper", 0.25, "muỗng cà phê", true]),
    steps: ["Gọt khoai tây và cà rốt, rửa sạch rồi cắt miếng vừa ăn. Băm hành tím; thái nhỏ hành lá và ngò rí.", "Ướp thịt heo xay với một ít nước mắm, muối và hành tím khoảng 15 phút.", "Phi thơm hành với dầu, cho thịt vào xào đến săn. Thêm 1 lít nước, đun sôi và hớt bọt.", "Cho khoai tây và cà rốt vào nấu đến khi chín mềm. Nêm muối, hạt nêm nếu dùng, tiêu vừa ăn. Tắt bếp, thêm hành lá và ngò rí."],
  },
  "garlic-greens": {
    name: "Cải ngọt xào tỏi",
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/2-cach-lam-cai-ngot-xao-toi-thom-ngon-dan-da-cho-bua-com-gia-08889", "Cải ngọt xào tỏi — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 10, cookingTime: 5, difficulty: "Dễ",
    ingredients: measured(["cai-ngot", 500, "g"], ["garlic", 4, "tép"], ["ginger", 1, "nhánh nhỏ"], ["oil", 2, "muỗng canh"], ["salt", 0.5, "muỗng cà phê"], ["stock-cube", 1, "muỗng cà phê", true], ["pepper", 0.25, "muỗng cà phê", true]),
    steps: ["Nhặt cải ngọt, bỏ lá úa, rửa sạch và cắt khúc vừa ăn. Đập dập tỏi; gừng thái lát mỏng.", "Đun nóng dầu, phi tỏi đến thơm rồi cho gừng vào đảo nhanh.", "Cho cải vào xào lửa lớn khoảng 2 phút. Nêm muối và hạt nêm nếu dùng, đảo tiếp đến khi cải vừa chín xanh. Rắc tiêu nếu thích và dùng nóng."],
  },
  "garlic-noodle": {
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/2-cach-lam-mi-xao-rau-cai-thanh-dam-ngon-ngot-don-gian-doi-vi-08327", "Mì xào rau cải — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 15, cookingTime: 20, difficulty: "Dễ",
    ingredients: measured(["noodle", 2, "gói"], ["spinach", 400, "g"], ["shallot", 4, "củ nhỏ"], ["oil", 2, "muỗng canh"], ["stock-cube", 1, "muỗng cà phê"], ["salt", 0.25, "muỗng cà phê", true], ["soy-sauce", 1, "muỗng canh", true]),
    steps: ["Ngâm mì trong nước mát khoảng 5–7 phút cho mềm, vớt ra xả nhanh rồi để ráo. Rửa rau cải, cắt khúc 7–10 cm; hành tím thái lát.", "Làm nóng dầu, phi hành tím thơm. Cho rau cải vào xào khoảng 1–2 phút.", "Thêm mì, đảo trên lửa vừa khoảng 3 phút. Nêm hạt nêm, tiêu hoặc nước tương theo khẩu vị; đảo thêm 1–2 phút đến khi mì nóng và rau vừa chín."],
    tips: ["Nguồn dùng mì gói và cải bẹ xanh; nếu dùng mì khô/tươi khác, sơ chế theo bao bì và giảm gia vị nếu mì đã có gói nêm."],
  },
  "cabbage-egg": {
    source: recipeSource("https://cooponline.vn/cong-thuc-nau-an/bap-cai-xao-trung-mon-xao-thanh-vi-cho-bua-com-gia-dinh/", "Bắp cải xào trứng — Co.op Online", "exact"),
    servings: 2, preparationTime: 10, cookingTime: 10, difficulty: "Dễ",
    ingredients: measured(["cabbage", 400, "g"], ["egg", 2, "quả"], ["garlic", 2, "tép", true], ["oil", 1, "muỗng canh"], ["fish-sauce", 1, "muỗng cà phê"], ["salt", 0.25, "muỗng cà phê"]),
    steps: ["Thái bắp cải thành sợi vừa ăn, rửa sạch và để ráo. Đập trứng vào bát, đánh tan.", "Phi tỏi với dầu nếu dùng. Cho bắp cải vào xào khoảng 3–4 phút đến khi vừa mềm.", "Gạt bắp cải sang một bên, đổ trứng vào chảo và đảo đến khi trứng gần chín. Trộn cùng bắp cải, nêm nước mắm và muối, đảo thêm đến khi trứng chín hẳn."],
  },
  "pork-cabbage": {
    name: "Bắp cải xào thịt băm",
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/cach-lam-bap-cai-xao-thit-bam-thom-ngon-cuc-nhanh-chong-tai-17191", "Bắp cải xào thịt băm — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 10, cookingTime: 15, difficulty: "Dễ",
    ingredients: measured(["ground-pork", 200, "g"], ["cabbage", 300, "g"], ["scallion", 2, "nhánh", true], ["cilantro", 2, "nhánh", true], ["garlic", 5, "tép"], ["oil", 2, "muỗng canh"], ["fish-sauce", 1, "muỗng canh"], ["salt", 0.25, "muỗng cà phê", true], ["stock-cube", 1, "muỗng cà phê", true], ["sugar", 0.5, "muỗng cà phê", true], ["pepper", 0.25, "muỗng cà phê", true]),
    steps: ["Tách lá bắp cải, ngâm nước muối loãng khoảng 10 phút, rửa lại rồi thái miếng vừa ăn. Ướp thịt heo xay với nước mắm, gia vị và chút tiêu khoảng 15 phút.", "Đun nóng một muỗng canh dầu, phi tỏi băm thơm. Cho thịt vào cùng 2 muỗng canh nước, đảo 2–3 phút đến khi thịt săn và chín.", "Cho bắp cải vào, tăng lửa lớn và xào nhanh khoảng 3 phút. Nêm lại vừa ăn; thêm hành lá, ngò rí rồi tắt bếp."],
  },
  "shrimp-greens": {
    name: "Tôm xào cà chua rau cải",
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/cach-lam-tom-xao-ca-chua-rau-cai-thom-ngon-la-mieng-don-gian-07937", "Tôm xào cà chua rau cải — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 15, cookingTime: 10, difficulty: "Dễ",
    ingredients: measured(["shrimp", 250, "g"], ["tomato", 2, "quả"], ["bok-choy", 200, "g"], ["cilantro", 2, "nhánh"], ["garlic", 2, "tép"], ["chili", 0.25, "muỗng cà phê bột", true], ["oil", 1, "muỗng canh"], ["sugar", 2, "muỗng cà phê"], ["stock-cube", 0.5, "muỗng cà phê"], ["salt", 0.5, "muỗng cà phê"], ["pepper", 0.25, "muỗng cà phê", true]),
    steps: ["Bóc vỏ, bỏ chỉ lưng tôm, rửa sạch và để ráo. Rửa cải thìa, ngâm nước muối loãng 5 phút rồi cắt khúc. Cà chua bổ múi cau, tỏi băm.", "Đun nóng dầu, phi thơm tỏi rồi cho cà chua vào đảo khoảng 2 phút. Thêm tôm, đường, hạt nêm, muối và ớt bột nếu dùng; xào khoảng 4 phút đến khi tôm săn và chín đục.", "Cho cải thìa vào xào nhanh khoảng 2 phút đến khi vừa chín. Rắc ngò rí và tiêu, dùng nóng."],
  },
  "pumpkin-soup": {
    name: "Canh bí đỏ nấu tôm tươi",
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/2-cach-nau-canh-bi-do-voi-tom-va-thit-bam-thom-ngon-02271", "Canh bí đỏ nấu tôm tươi — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 20, cookingTime: 30, difficulty: "Dễ",
    ingredients: measured(["pumpkin", 200, "g"], ["shrimp", 150, "g"], ["shallot", 1, "củ nhỏ"], ["water", 1000, "ml"], ["oil", 0.5, "muỗng canh"], ["salt", 0.5, "muỗng cà phê"], ["stock-cube", 1, "muỗng cà phê", true]),
    steps: ["Gọt bí đỏ, bỏ hạt, rửa sạch rồi cắt miếng vuông vừa ăn. Bóc vỏ, bỏ chỉ lưng tôm, rửa sạch rồi cắt nhỏ.", "Ướp tôm với hành tím băm, muối và hạt nêm khoảng 10 phút.", "Đun nóng dầu trong nồi, cho tôm vào xào đến khi săn. Thêm 1 lít nước, đun sôi khoảng 10 phút và hớt bọt.", "Cho bí đỏ vào, đậy nắp nấu khoảng 10 phút đến khi bí mềm nhưng không nát. Nêm lại vừa ăn rồi tắt bếp."],
  },
  "glass-noodle-stir": {
    name: "Miến xào rau củ chay",
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/cach-lam-mien-xao-rau-cu-chay-thom-ngon-hap-dan-khong-thua-09474", "Miến xào rau củ chay — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 20, cookingTime: 10, difficulty: "Dễ",
    ingredients: measured(["glass-noodle", 50, "g"], ["rice-stick-noodle", 20, "g"], ["bean-sprout", 100, "g"], ["dried-mushroom", 20, "g"], ["carrot", 1, "củ"], ["mushroom", 200, "g nấm hải sản"], ["leek", 2, "cây"], ["vegan-stock-cube", 1.3, "muỗng cà phê"], ["sugar", 0.5, "muỗng cà phê"], ["soy-sauce", 1, "muỗng cà phê"], ["oil", 3, "muỗng canh"]),
    steps: ["Ngâm miến, mì chũ và nấm mèo riêng trong nước cho mềm rồi để ráo. Thái cà rốt thành sợi; rửa sạch giá và nấm hải sản; cắt hành boa rô.", "Chần cà rốt và nấm nhanh trong nước sôi rồi vớt ra để ráo. Hòa hạt nêm chay, đường và nước tương với một ít nước.", "Phi thơm hành boa rô với dầu. Cho cà rốt, nấm và nấm mèo vào xào; thêm miến, mì chũ, giá và phần gia vị. Đảo đến khi miến mềm, thấm đều và rau vừa chín."],
  },
  "shrimp-tomato": {
    name: "Tôm sốt cà chua và tỏi",
    source: recipeSource("https://www.knorr.com/vn/r/tm-st-c-chua-v-ti--mn-ngon-t-tm-d-lm-ti-nh.html/157881", "Tôm sốt cà chua và tỏi — Knorr", "exact"),
    servings: 4, preparationTime: 15, cookingTime: 30, difficulty: "Dễ",
    ingredients: measured(["shrimp", 300, "g"], ["tomato", 2, "quả nhỏ"], ["garlic", 10, "g"], ["scallion", 10, "g", true], ["oil", 2, "muỗng cà phê"], ["stock-cube", 28, "g"], ["water", 0.5, "chén"], ["pepper", 0.25, "muỗng cà phê", true]),
    steps: ["Rửa tôm, bóc vỏ và bỏ chỉ lưng; để ráo. Băm tỏi, thái cà chua và hành lá.", "Ướp tôm với gói gia vị cá kho Knorr, một nửa tỏi và tiêu khoảng 15 phút.", "Đun nóng dầu, phi thơm phần tỏi còn lại. Cho tôm đã ướp và cà chua vào đảo đến khi tôm hồng đều.", "Thêm nửa chén nước, đậy nắp nấu đến khi tôm chín hoàn toàn và sốt cà chua sệt lại. Rắc hành lá nếu thích và dùng với cơm nóng."],
  },
  "fish-boil": {
    name: "Cá diêu hồng hấp gừng hành",
    source: recipeSource("https://vnexpress.net/doi-song-cooking-ca-dieu-hong-hap-gung-hanh-4554129.html", "Cách làm cá diêu hồng hấp gừng hành — VnExpress", "exact"),
    servings: 4, preparationTime: 60, cookingTime: 30, difficulty: "Dễ",
    ingredients: measured(["fish", 1, "con diêu hồng (1–1,2 kg)"], ["ginger", 1, "nhánh"], ["shallot", 4, "củ"], ["scallion", 1, "bó"], ["dill", 1, "bó nhỏ"], ["chili", 1, "quả", true], ["soy-sauce", 1, "muỗng canh"], ["oyster-sauce", 1, "muỗng canh"], ["sugar", 0.5, "muỗng canh"], ["stock-cube", 1, "muỗng cà phê"], ["pepper", 0.5, "muỗng cà phê"]),
    steps: ["Làm sạch cá, bỏ màng đen và máu trong bụng, rửa sạch rồi thấm khô. Khứa vài đường hai bên thân cá. Gừng thái sợi, hành lá cắt khúc.", "Pha sốt từ nước tương, dầu hào, đường, hạt nêm và tiêu. Xoa sốt lên cá, thêm gừng và hành khô; ướp trong ngăn mát khoảng 1 giờ.", "Đun sôi nước trong nồi hấp. Hấp cá 20–25 phút tùy kích cỡ; thêm hành lá và gừng ở những phút cuối. Kiểm tra phần thịt dày nhất đã đục và tách thớ trước khi dùng."],
    tips: ["Cá cỡ nhỏ hơn cần giảm thời gian hấp; kiểm tra thịt cá đã đục và tách thớ trước khi dùng."],
  },
  "egg-steam": {
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/cach-lam-trung-hap-mem-min-nung-ninh-bo-duong-cho-be-de-lam-23658", "Trứng hấp mềm mịn — Điện máy XANH", "exact"),
    // The source page says “Cho 1 - 2 người” while its JSON-LD recipeYield is
    // “1”. Keep the listed ingredient amounts, but do not scale an ambiguous yield.
    servings: null, preparationTime: 5, cookingTime: 20, difficulty: "Dễ",
    ingredients: measured(["egg", 2, "quả"], ["water", 1, "chén"], ["salt", 0.5, "muỗng cà phê"], ["soy-sauce", 1, "muỗng cà phê", true], ["scallion", 1, "nhánh", true]),
    steps: ["Đánh tan 2 quả trứng với muối. Đong lượng trứng trong chén, thêm lượng nước ấm khoảng gấp đôi rồi khuấy đều.", "Lọc hỗn hợp qua rây, hớt bọt và đổ vào tô chịu nhiệt. Đậy tô bằng nắp hoặc đĩa nhỏ để nước ngưng tụ không nhỏ xuống mặt trứng.", "Đặt tô vào xửng khi nước đã sôi nhẹ, hấp lửa vừa khoảng 20 phút. Xiên tăm vào giữa; khi rút ra sạch, trứng đã chín. Dùng với hành lá hoặc chút nước tương."],
    stepDurations: [null, null, 20],
    tips: ["Nguồn ghi khẩu phần cho 1–2 người nhưng JSON-LD ghi 1; ứng dụng giữ nguyên định lượng nguồn và không tự quy đổi khẩu phần. Dùng nước ấm 50–70°C, lượng nước xấp xỉ gấp đôi thể tích trứng."],
  },
  "carrot-egg": {
    source: recipeSource("https://voh.com.vn/dinh-duong/mon-ngon-tu-ca-rot-389056.html", "Các món ngon từ cà rốt: cà rốt xào trứng — VOH", "exact"),
    servings: 2, preparationTime: 10, cookingTime: 8, difficulty: "Dễ",
    ingredients: measured(["egg", 2, "quả"], ["carrot", 1, "củ vừa (150 g)"], ["oil", 1, "muỗng canh"], ["fish-sauce", 1, "muỗng cà phê"], ["salt", 0.25, "muỗng cà phê"], ["scallion", 1, "nhánh", true]),
    steps: ["Gọt vỏ cà rốt, rửa sạch rồi bào sợi mảnh. Đập trứng vào tô, thêm nước mắm và đánh tan.", "Làm nóng dầu trên chảo, cho cà rốt vào xào lửa vừa 3–4 phút đến khi mềm nhưng còn hơi giòn.", "Dàn cà rốt ra, đổ trứng vào chảo. Đợi trứng se mặt rồi đảo tơi, trộn cùng cà rốt đến khi trứng chín hoàn toàn. Nêm muối vừa ăn, rắc hành lá nếu có và dùng nóng."],
    tips: ["Nguồn hướng dẫn xào riêng cà rốt rồi trộn với trứng; lượng gia vị trong app được ghi rõ để dễ nêm."],
  },
  "noodle-egg": {
    name: "Mì xào trứng ốp la",
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/cach-lam-mi-xao-trung-nhanh-gon-ma-thom-ngon-hap-dan-01029", "Mì xào trứng ốp la — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 10, cookingTime: 20, difficulty: "Dễ",
    ingredients: measured(["noodle", 1, "gói"], ["egg", 2, "quả"], ["cilantro", 3, "nhánh"], ["shallot", 3, "củ"], ["scallion", 4, "nhánh"], ["tomato", 0.5, "quả để trang trí", true], ["oil", 0.5, "muỗng canh"], ["fish-sauce", 0.5, "muỗng canh"], ["soy-sauce", 1, "muỗng canh"]),
    steps: ["Cho vắt mì vào 400 ml nước sôi khoảng 30–60 giây cho vừa tơi, vớt ra xả nhanh nước mát rồi để ráo. Trộn mì với phần sốt trong gói và khoảng 1/3 gói nêm.", "Băm hành tím, cắt nhỏ hành lá và ngò rí. Đun nóng dầu, phi thơm hành tím rồi cho mì vào chảo.", "Thêm nước mắm và nước tương, đảo mì trên lửa vừa khoảng 2 phút cho thấm nóng. Gắp mì ra đĩa.", "Chiên 2 quả trứng ốp la trong chảo đến độ chín mong muốn, đặt lên mì. Rắc hành lá, ngò rí; dùng cà chua thái lát để trang trí nếu có."],
  },
  "chicken-carrot": {
    name: "Su su cà rốt xào thịt gà",
    source: recipeSource("https://nutri.vnamedical.com/wp-content/uploads/2021/06/MIEN-BAC-XUAN-HE-Cong-thuc-nau-khau-phan-thu-20.pdf", "Su su cà rốt xào thịt gà — VNA Medical Nutrition", "exact"),
    servings: 2, preparationTime: 20, cookingTime: 12, difficulty: "Dễ",
    ingredients: measured(["chicken", 100, "g"], ["chayote", 300, "g"], ["carrot", 60, "g"], ["shallot", 1, "củ nhỏ"], ["garlic", 1, "tép"], ["scallion", 1, "nhánh", true], ["cilantro", 1, "nhánh", true], ["oil", 1, "muỗng canh"], ["stock-cube", 0.5, "muỗng cà phê"], ["salt", 0.25, "muỗng cà phê"]),
    steps: ["Thái gà thành lát mỏng, ướp với một ít hạt nêm 15 phút. Gọt su su và cà rốt, thái sợi mỏng; chần nhanh qua nước sôi rồi để ráo.", "Pha hạt nêm với khoảng 2 muỗng canh nước. Phi thơm hành tím và tỏi với dầu, cho gà vào xào đến khi săn và gần chín.", "Cho su su và cà rốt vào xào cùng. Thêm phần nước gia vị, đảo đến khi rau củ vừa chín và thịt gà chín hoàn toàn. Thêm hành lá, ngò nếu thích rồi tắt bếp."],
  },
  "beef-tomato": {
    source: recipeSource("https://cookpad.com/vn/cong-thuc/24459688", "Thịt bò xào cà chua — Cookpad", "exact"),
    servings: 2, preparationTime: 15, cookingTime: 10, difficulty: "Dễ",
    ingredients: measured(["beef", 200, "g"], ["tomato", 2, "quả vừa"], ["onion", 0.5, "củ", true], ["garlic", 2, "tép", true], ["oil", 1, "muỗng canh"], ["fish-sauce", 1, "muỗng cà phê"], ["soy-sauce", 1, "muỗng cà phê"], ["sugar", 0.5, "muỗng cà phê"]),
    steps: ["Thái bò mỏng ngang thớ. Ướp với nước tương và một nửa tỏi 10 phút. Cà chua bổ múi cau; hành tây thái múi nếu dùng.", "Làm chảo thật nóng với một nửa dầu, xào bò nhanh 1–2 phút đến khi vừa đổi màu rồi gắp ra.", "Thêm dầu còn lại, phi tỏi. Cho cà chua và hành tây vào xào 2–3 phút đến khi cà chua mềm nhưng chưa nát; nêm nước mắm và đường.", "Cho bò trở lại chảo, đảo nhanh 30–60 giây cho nóng đều. Tắt bếp khi bò vừa chín để thịt không dai; dùng với cơm."],
    tips: ["Nguồn là bò xào rau củ có cà chua; lượng gia vị đã được rút gọn để tập trung vào bò và cà chua."],
  },
  "bread-egg": {
    name: "Bánh mì trứng ốp la rau củ",
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/cach-lam-banh-mi-trung-op-la-ngon-an-sang-kieu-moi-day-du-dinh-duong-23491", "Bánh mì trứng ốp la rau củ — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 10, cookingTime: 12, difficulty: "Dễ",
    ingredients: measured(["bread", 2, "ổ"], ["egg", 2, "quả"], ["potato", 0.5, "củ"], ["tomato", 0.5, "quả"], ["onion", 0.25, "củ"], ["garlic", 1, "tép"], ["cilantro", 1, "nhánh", true], ["oil", 1, "muỗng canh"], ["salt", 0.5, "muỗng cà phê"], ["pepper", 0.25, "muỗng cà phê", true], ["soy-sauce", 1, "muỗng cà phê", true], ["chili-sauce", 1, "muỗng cà phê", true]),
    steps: ["Gọt khoai tây, cắt hạt lựu nhỏ rồi luộc hoặc áp chảo đến khi gần mềm. Cắt cà chua và hành thành hạt lựu, băm tỏi.", "Phi thơm tỏi với ít dầu. Cho hành, khoai tây và cà chua vào xào đến khi rau củ mềm; nêm muối, tiêu và chút nước tương nếu dùng.", "Dồn rau củ sang một bên chảo, thêm chút dầu vào khoảng trống rồi chiên trứng ốp la đến độ chín mong muốn.", "Kẹp trứng và rau củ vào bánh mì. Thêm ngò hoặc tương ớt nếu thích, dùng nóng."],
  },
  "cucumber-salad": {
    name: "Salad dưa leo sốt giấm",
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/3-cach-lam-salad-dua-leo-sot-giam-va-sot-kem-thanh-mat-don-05145", "Salad dưa leo sốt giấm — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 30, cookingTime: 0, difficulty: "Dễ",
    ingredients: measured(["cucumber", 1.5, "quả"], ["vinegar", 4, "muỗng canh"], ["water", 2, "muỗng canh"], ["sugar", 3, "muỗng canh"], ["onion", 0.5, "củ"], ["dill", 30, "g"], ["mint", 30, "g"], ["salt", 0.5, "muỗng cà phê"], ["pepper", 0.25, "muỗng cà phê", true]),
    steps: ["Rửa dưa leo, thái lát mỏng. Thái hành tây lát mỏng; nhặt và rửa sạch thì là, bạc hà.", "Khuấy giấm với nước và đường đến khi tan. Nếm lại để sốt có vị chua ngọt cân bằng.", "Trộn dưa leo với hành tây, thì là, bạc hà và sốt. Đậy lại, để lạnh khoảng 20–30 phút cho ngấm rồi dùng mát."],
  },
  "fried-rice": {
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/com-chien-trung-cuc-ngon-cho-mua-mua-00365", "Cơm chiên trứng — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 10, cookingTime: 12, difficulty: "Dễ",
    ingredients: measured(["rice", 2, "chén cơm nguội"], ["egg", 2, "quả"], ["shallot", 1, "củ"], ["scallion", 1, "nhánh", true], ["fish-sauce", 1, "muỗng canh"], ["oil", 1.5, "muỗng canh"], ["salt", 0.25, "muỗng cà phê"]),
    steps: ["Dùng cơm nguội tơi, bóp nhẹ để tách hạt. Thái hành tím, cắt nhỏ hành lá. Đánh tan trứng với chút muối.", "Làm nóng dầu, phi hành tím thơm. Cho cơm vào đảo lửa vừa 4–5 phút để hạt cơm nóng và săn.", "Dàn cơm ra, đổ trứng vào và đảo nhanh để trứng bám quanh hạt. Thêm nước mắm, tiếp tục rang đến khi cơm tơi, trứng chín hoàn toàn.", "Nếm lại, rắc hành lá rồi tắt bếp. Dùng nóng; nếu cơm khô có thể thêm 1 muỗng canh nước khi rang."],
    tips: ["Cơm để nguội trong tủ mát giúp hạt tơi hơn; nếu dùng cơm mới nấu, trải ra cho bay hơi trước khi chiên."],
  },
  "glass-noodle-soup": {
    source: recipeSource("https://amthucdinhduong.com.vn/mon-an/mien-sup-rau-cu-chay/", "Miến súp rau củ chay — Ẩm thực dinh dưỡng", "exact"),
    servings: 2, preparationTime: 15, cookingTime: 15, difficulty: "Dễ",
    ingredients: measured(["glass-noodle", 80, "g"], ["carrot", 0.5, "củ"], ["mushroom", 100, "g"], ["cabbage", 100, "g", true], ["water", 900, "ml"], ["soy-sauce", 1, "muỗng canh"], ["salt", 0.5, "muỗng cà phê"], ["scallion", 1, "nhánh", true]),
    steps: ["Ngâm miến theo hướng dẫn bao bì đến khi mềm, cắt ngắn và để ráo. Cà rốt thái lát mỏng, nấm cắt vừa ăn; thái bắp cải nếu dùng.", "Đun sôi nước, cho cà rốt vào nấu 4–5 phút. Thêm nấm, nêm nước tương và muối; nấu thêm 3 phút.", "Cho bắp cải vào nếu dùng, đun đến khi vừa mềm. Thả miến vào nồi, nấu theo loại miến khoảng 2–4 phút đến khi trong mềm.", "Nếm lại nước dùng, tắt bếp và rắc hành lá. Ăn ngay để miến không hút hết nước."],
    tips: ["Công thức nguồn là súp rau củ chay; thời gian nấu miến cần theo bao bì để tránh nhũn."],
  },
  "carrot-salad": {
    name: "Gỏi bắp cải cà rốt chay",
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/2-cach-lam-goi-bap-cai-ca-rot-chay-thanh-dam-cho-mam-com-ngay-12653", "Gỏi bắp cải cà rốt chay — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 25, cookingTime: 10, difficulty: "Dễ",
    ingredients: measured(["cabbage", 150, "g"], ["carrot", 25, "g"], ["chili", 0.5, "quả ớt sừng", true], ["lemongrass", 1.5, "nhánh"], ["lime", 0.5, "quả"], ["onion", 0.5, "củ"], ["tofu", 50, "g"], ["rau-ram", 25, "g"], ["peanut", 15, "g"], ["vegan-fish-sauce", 0.5, "muỗng canh"], ["vinegar", 0.25, "muỗng canh"], ["salt", 1, "muỗng cà phê"], ["sugar", 2, "muỗng cà phê"], ["oil", 0.5, "muỗng cà phê", true]),
    steps: ["Thái bắp cải, ngâm nước muối loãng 1 phút, rửa lại và để ráo. Bào cà rốt sợi, thái hành tây mỏng, sả lát, ớt và rau răm.", "Vắt chanh lên bắp cải, thêm một phần muối và đường. Trộn cà rốt vào, để 10 phút rồi vắt nhẹ cho ráo. Ướp hành tây riêng với giấm, chút muối và đường 10 phút rồi vắt ráo.", "Cắt đậu hũ thành hạt lựu, áp chảo với chút dầu đến vàng nhẹ. Trộn bắp cải, cà rốt, hành tây với sả, ớt, nước mắm chay và phần đường còn lại.", "Trộn rau răm vào sau cùng. Rắc đậu phộng giã lên trên và dùng ngay để gỏi còn giòn."],
  },
  "mushroom-egg": {
    name: "Trứng gà non xào nấm",
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/cach-lam-trung-ga-non-xao-nam-ngon-bang-chao-inox-elmich-22359", "Trứng gà non xào nấm — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 15, cookingTime: 20, difficulty: "Dễ",
    ingredients: measured(["chicken-immature-eggs", 200, "g"], ["mushroom", 350, "g nấm các loại"], ["shallot", 1.5, "củ"], ["scallion", 1, "nhánh"], ["oil", 1, "muỗng canh"], ["fish-sauce", 1, "muỗng cà phê"], ["oyster-sauce", 1, "muỗng cà phê", true], ["salt", 0.25, "muỗng cà phê"], ["pepper", 0.25, "muỗng cà phê", true], ["kaffir-lime-leaf", 1.5, "lá", true], ["chili", 0.5, "quả", true]),
    steps: ["Làm sạch trứng gà non, để ráo. Cắt bỏ gốc nấm, rửa nhanh và để thật ráo; nấm to thì thái vừa ăn. Băm hành tím, thái hành lá và lá chanh.", "Đun nóng dầu, phi thơm hành tím. Cho trứng gà non vào xào nhẹ lửa vừa, nêm nước mắm và muối.", "Khi trứng gần chín, thêm nấm và đảo đến khi nấm chín, nước trong chảo rút bớt. Nêm dầu hào và tiêu nếu dùng; thêm lá chanh, ớt và hành lá, đảo đều rồi dùng nóng."],
  },
  "tofu-greens": {
    name: "Đậu hũ xào cải thìa",
    source: recipeSource("https://bundaumamtom.com/cac-mon-rau-xao-voi-dau-hu-co-huong-vi-ngon-dinh-chop/", "Đậu hũ xào cải thìa — Bún đậu mắm tôm", "exact"),
    servings: 2, preparationTime: 15, cookingTime: 10, difficulty: "Dễ",
    ingredients: measured(["tofu", 1, "bìa"], ["bok-choy", 3, "cây"], ["soy-sauce", 1, "muỗng canh"], ["oyster-sauce", 1, "muỗng canh", true], ["cooking-wine", 1, "muỗng canh", true], ["sesame-oil", 1, "muỗng canh", true], ["cornstarch", 1, "muỗng canh", true], ["oil", 1, "muỗng canh"], ["salt", 0.5, "muỗng cà phê"], ["pepper", 0.5, "muỗng cà phê"]),
    steps: ["Cắt đậu hũ thành miếng vừa ăn, thấm khô rồi chiên áp chảo đến vàng đều. Rửa cải thìa, tách bẹ và để ráo.", "Pha nước xốt gồm nước tương, dầu hào nếu dùng, rượu nấu ăn, dầu mè, tiêu, bột năng và 2 muỗng canh nước.", "Làm nóng chảo, cho cải thìa vào xào nhanh khoảng 20 giây. Thêm đậu hũ chiên và nước xốt, đảo nhẹ cho xốt phủ đều và sệt lại. Dùng nóng với cơm."],
  },
  "potato-egg": {
    source: recipeSource("https://cachnaungon.com/cach-lam-khoai-tay-xao-trung-mem-beo-thom-ngon-16698/", "Khoai tây xào trứng — Cách Nấu Ngon", "exact"),
    servings: 2, preparationTime: 10, cookingTime: 15, difficulty: "Dễ",
    ingredients: measured(["potato", 2, "củ vừa (300 g)"], ["egg", 2, "quả"], ["oil", 1.5, "muỗng canh"], ["salt", 0.5, "muỗng cà phê"], ["scallion", 1, "nhánh", true], ["pepper", 0.25, "muỗng cà phê", true]),
    steps: ["Gọt khoai, thái lát mỏng khoảng 3–4 mm rồi ngâm nước 5 phút để bớt tinh bột. Vớt ra để ráo; đánh tan trứng với một nửa muối.", "Chần khoai trong nước sôi 3–4 phút đến khi vừa mềm nhưng chưa nát, vớt ra để ráo.", "Đun nóng dầu, cho khoai vào áp chảo và đảo nhẹ 2–3 phút. Đổ trứng phủ đều, để se rồi đảo đến khi trứng chín hoàn toàn.", "Nêm phần muối còn lại, tiêu và hành lá nếu có. Dùng nóng."],
    tips: ["Nguồn cũng chần khoai trước khi xào; thời gian chần phụ thuộc độ dày lát khoai."],
  },
  "coconut-pumpkin": {
    name: "Canh bí đỏ nấu nước cốt dừa chay",
    source: recipeSource("https://tiepthigiadinh.vn/canh-bi-do-d5436.html", "Canh bí đỏ nấu nước cốt dừa chay — Tiếp Thị Gia Đình", "exact"),
    servings: 2, preparationTime: 10, cookingTime: 20, difficulty: "Dễ",
    ingredients: measured(["pumpkin", 200, "g"], ["coconut-milk", 100, "ml"], ["water", 300, "ml"], ["scallion", 1, "nhánh", true], ["culantro", 1, "nhánh", true], ["oil", 1, "muỗng cà phê"], ["sugar", 0.5, "muỗng cà phê"], ["salt", 0.25, "muỗng cà phê"], ["vegan-stock-cube", 0.5, "muỗng cà phê", true]),
    steps: ["Gọt bí đỏ, bỏ hạt, rửa sạch và cắt miếng vừa ăn. Phi thơm chút dầu trong nồi.", "Cho bí đỏ vào xào nhẹ với đường, muối và hạt nêm chay nếu dùng. Thêm nước vừa ngập bí, đun đến khi bí mềm.", "Rót nước cốt dừa vào, khuấy nhẹ và đun sôi lại một lần. Nếm chỉnh mặn ngọt; thêm hành lá, ngò gai rồi tắt bếp."],
  },
  "peanut-noodle": {
    name: "Mì Ý trộn sốt đậu phộng",
    source: recipeSource("https://extension.umd.edu/programs/family-consumer-sciences/snap-ed/eat-smart/recipes/easy-peanut-noodles", "Easy Peanut Noodles — University of Maryland Extension", "exact"),
    servings: 2, preparationTime: 8, cookingTime: 8, difficulty: "Dễ",
    ingredients: measured(["pasta", 100, "g"], ["peanut", 2, "muỗng canh, xay mịn"], ["bell-pepper", 0.5, "quả"], ["carrot", 0.5, "củ"], ["scallion", 1, "nhánh"], ["garlic", 1, "tép"], ["ginger", 0.5, "muỗng cà phê"], ["soy-sauce", 1.5, "muỗng canh"], ["lime", 1, "muỗng canh nước cốt"], ["honey", 1, "muỗng cà phê"], ["water", 4, "muỗng canh"], ["sesame-oil", 1, "muỗng cà phê", true], ["chili-sauce", 1, "muỗng cà phê", true], ["cilantro", 1, "nhánh", true]),
    steps: ["Luộc mì Ý theo hướng dẫn trên bao bì. Chừa lại một ít nước luộc rồi để ráo.", "Khuấy đậu phộng xay với nước ấm đến khi mịn. Thêm nước tương, tỏi băm, gừng, nước cốt chanh, mật ong và dầu mè nếu dùng; khuấy thành sốt sánh.", "Thái ớt chuông và cà rốt thành sợi, hành lá cắt nhỏ. Trộn mì với sốt, rau củ và hành lá. Nếu sốt đặc, thêm từng muỗng nước luộc mì cho vừa độ áo sợi.", "Nếm lại vị chua mặn ngọt, thêm tương ớt hoặc ngò rí nếu thích và dùng ngay."],
  },
  "cabbage-soup": {
    name: "Canh bắp cải thịt bằm",
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/cach-nau-canh-bap-cai-thit-bam-don-gian-thom-ngon-ngot-thanh-09186", "Canh bắp cải thịt bằm — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 10, cookingTime: 15, difficulty: "Dễ",
    ingredients: measured(["cabbage", 300, "g"], ["ground-pork", 100, "g"], ["water", 900, "ml"], ["shallot", 1, "củ nhỏ"], ["fish-sauce", 1, "muỗng cà phê"], ["salt", 0.5, "muỗng cà phê"], ["sugar", 0.5, "muỗng cà phê"], ["scallion", 1, "nhánh", true], ["oil", 1, "muỗng cà phê", true]),
    steps: ["Thái bắp cải thành miếng vừa ăn, rửa sạch. Băm hành tím. Ướp thịt heo xay với chút nước mắm.", "Phi hành tím với ít dầu, cho thịt vào xào đến săn và tơi.", "Thêm 900 ml nước, đun sôi rồi cho bắp cải vào. Nấu lửa vừa 7–10 phút đến khi cải mềm vừa.", "Nêm nước mắm, muối và đường, nếm lại cho vừa miệng. Thêm hành lá rồi tắt bếp."],
  },
  "potato-mash": {
    source: recipeSource("https://antfarm.com.vn/blogs/cong-thuc-che-bien/cach-lam-khoai-tay-nghien-chuan-vi-nha-hang", "Cách làm khoai tây nghiền — Ant Farm", "exact"),
    servings: 2, preparationTime: 10, cookingTime: 20, difficulty: "Dễ",
    ingredients: measured(["potato", 400, "g (2–3 củ)"], ["butter", 20, "g"], ["milk", 60, "ml"], ["salt", 0.5, "muỗng cà phê"], ["pepper", 0.25, "muỗng cà phê", true]),
    steps: ["Gọt khoai, cắt khối đều nhau. Cho vào nồi, thêm nước ngập mặt và một nửa muối; luộc 15–18 phút đến khi xiên nĩa xuyên dễ dàng.", "Chắt hết nước, để khoai trong nồi nóng thêm khoảng 1 phút cho bay hơi. Nghiền khoai khi còn nóng.", "Đun ấm sữa, cho bơ vào khuấy tan. Rót từ từ vào khoai và nghiền/trộn đến độ mịn mong muốn.", "Nêm muối còn lại, tiêu nếu dùng. Nếu nghiền quá đặc, thêm từng ít sữa ấm; dùng nóng."],
    tips: ["Nguồn dùng khoai tây nghiền với sữa và bơ làm món ăn kèm; công thức này rút gọn cho 2 khẩu phần."],
  },
  "corn-egg": {
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/cach-lam-bap-xao-trung-thom-ngon-beo-bui-an-la-ghien-ngay-16699", "Bắp xào trứng — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 10, cookingTime: 12, difficulty: "Dễ",
    ingredients: measured(["corn", 1, "trái bắp Mỹ (200 g hạt)"], ["egg", 2, "quả"], ["oil", 1, "muỗng canh"], ["sugar", 0.5, "muỗng cà phê"], ["salt", 0.5, "muỗng cà phê"], ["scallion", 2, "nhánh", true]),
    steps: ["Tách hạt bắp. Nếu dùng bắp tươi, luộc hạt 5–7 phút đến khi vừa mềm rồi để ráo. Đánh trứng với đường và muối.", "Trộn hạt bắp với trứng đã đánh và hành lá cắt nhỏ nếu dùng.", "Làm nóng dầu trong chảo, đổ hỗn hợp bắp trứng vào xào lửa vừa 4–6 phút, đảo đều đến khi trứng đông và chín hoàn toàn.", "Nếm lại, tắt bếp và dùng nóng."],
    tips: ["Nguồn dùng bắp Mỹ, trứng, đường và muối; nếu dùng bắp đóng hộp, để ráo và giảm muối."],
  },
  "pasta-tomato": {
    name: "Mì Ý xào rau củ",
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/cach-lam-mi-y-xao-rau-cu-gion-ngon-chay-man-deu-dung-don-gian-13998", "Mì Ý xào rau củ — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 15, cookingTime: 30, difficulty: "Dễ",
    ingredients: measured(["pasta", 120, "g"], ["tomato", 2, "quả"], ["carrot", 1, "củ"], ["potato", 1, "củ"], ["shallot", 1, "muỗng canh băm"], ["ketchup", 2, "muỗng canh"], ["oil", 4, "muỗng canh"], ["vegan-stock-cube", 0.5, "muỗng canh"], ["salt", 1, "muỗng cà phê"], ["sugar", 1, "muỗng canh"], ["pepper", 0.5, "muỗng cà phê", true]),
    steps: ["Gọt cà rốt và khoai tây, cắt hạt lựu nhỏ; cắt cà rốt nhỏ hơn khoai vì lâu chín. Băm cà chua.", "Luộc mì Ý trong khoảng 700 ml nước có 1 muỗng canh dầu và 1 muỗng cà phê muối khoảng 10 phút, để ủ thêm 3 phút rồi vớt ráo.", "Đun nóng 3 muỗng canh dầu, phi hành tím. Cho cà chua vào xào khoảng 3 phút, thêm 1 chén nước. Khi sôi, cho cà rốt vào nấu khoảng 5 phút rồi thêm khoai tây.", "Nêm hạt nêm rau củ, đường, muối và tương cà; nấu đến khi rau củ chín mềm nhưng còn nguyên miếng. Nếm chỉnh gia vị, thêm tiêu nếu thích.", "Dọn mì ra đĩa, chan sốt rau củ lên trên hoặc đảo mì trong sốt trước khi dùng."],
  },
  "chicken-soup": {
    source: recipeSource("https://cookpad.com/vn/cong-thuc/217166", "Canh gà rau củ — Cookpad", "exact"),
    servings: 3, preparationTime: 15, cookingTime: 30, difficulty: "Dễ",
    ingredients: measured(["chicken", 300, "g"], ["potato", 2, "củ vừa"], ["carrot", 1, "củ"], ["water", 1200, "ml"], ["shallot", 1, "củ nhỏ"], ["fish-sauce", 1, "muỗng canh"], ["salt", 0.5, "muỗng cà phê"], ["scallion", 1, "nhánh", true]),
    steps: ["Chặt gà thành miếng nhỏ, rửa sạch và để ráo. Gọt khoai tây, cà rốt, cắt khối vừa ăn; băm hành tím.", "Cho gà vào nồi nước lạnh, đun sôi rồi hớt bọt. Hạ lửa, nấu 10 phút để gà ra nước ngọt.", "Cho cà rốt và khoai tây vào nồi. Nấu lửa vừa 15–20 phút đến khi rau củ mềm và gà chín tới xương.", "Nêm nước mắm, muối; kiểm tra phần thịt dày nhất không còn hồng và nước canh sôi nóng. Rắc hành lá rồi dùng."],
    tips: ["Nguồn cùng món dùng cổ, cánh và chân gà; công thức trong app đã biên soạn lại định lượng và bước nấu cho phần gà thông dụng."],
  },
  "shrimp-noodle": {
    name: "Mì nước tôm trứng",
    source: recipeSource("https://afamily.vn/bua-sang-ca-tuan-nhan-tenh-nho-5-cong-thuc-nau-mi-sieu-ngon-an-la-me-236260618173522202.chn", "Mì nước tôm — aFamily", "exact"),
    servings: 1, preparationTime: 10, cookingTime: 12, difficulty: "Dễ",
    ingredients: measured(["noodle", 1, "vắt (80–100 g)"], ["shrimp", 100, "g (3–5 con)"], ["egg", 1, "quả"], ["water", 500, "ml"], ["bok-choy", 50, "g"], ["oil", 1, "muỗng cà phê"]),
    steps: ["Bóc vỏ, bỏ chỉ lưng tôm và rửa sạch; nếu có đầu tôm, giữ lại để xào lấy vị ngọt cho nước dùng. Rửa rau xanh.", "Đun nóng dầu trong nồi nhỏ, xào tôm đến khi chuyển màu. Thêm nước, đun sôi và nấu vài phút cho nước dùng ngọt; nếu dùng đầu tôm, vớt bỏ trước khi cho mì.", "Cho mì vào nấu theo hướng dẫn bao bì, thêm rau xanh khi gần chín. Trong lúc đó, chiên trứng chín trong chảo riêng.", "Múc mì và nước dùng ra tô, đặt trứng chiên lên trên và dùng nóng."],
  },
  "rice-cooker-cheese-flan": {
    name: "Bánh flan phô mai nồi cơm điện",
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/cach-lam-banh-flan-pho-mai-bang-noi-com-dien-00703", "Bánh flan phô mai bằng nồi cơm điện — Điện máy XANH", "exact"),
    servings: 3, preparationTime: 15, cookingTime: 10, difficulty: "Dễ",
    equipment: ["Nồi cơm điện có xửng hấp", "khuôn chịu nhiệt", "rây lọc"],
    ingredients: measured(["sugar", 50, "g làm caramel"], ["lime", 0.25, "quả"], ["condensed-milk", 100, "ml"], ["milk", 300, "ml"], ["egg", 2, "quả"], ["cheese", 2, "miếng"], ["vanilla", 1, "muỗng cà phê"], ["water", 100, "ml"], ["butter", 15, "g chống dính"]),
    steps: ["Phết bơ mỏng quanh khuôn. Đun 50 g đường với khoảng 20 ml nước; khi chuyển màu cánh gián, thêm vài giọt chanh, rót caramel xuống đáy khuôn và để nguội.", "Khuấy sữa đặc với sữa tươi rồi hâm đến nóng lăn tăn, không để sôi mạnh. Đánh tan trứng với vani; rót từ từ sữa ấm vào trứng trong lúc khuấy, sau đó lọc qua rây.", "Cho một miếng phô mai vào mỗi khuôn rồi rót hỗn hợp trứng sữa lên trên. Đổ nước vào nồi cơm khoảng 1/4 chiều cao, bật Cook cho sôi; đặt xửng có khăn lót và xếp khuôn lên xửng.", "Hấp 3–5 phút, mở nắp lau nước đọng rồi hấp thêm khoảng 3 phút. Kiểm tra flan vừa đông nhưng còn rung nhẹ, lấy ra để nguội rồi làm lạnh trước khi ăn."],
  },
  "rice-cooker-yogurt-sponge": {
    name: "Bánh bông lan sữa chua nồi cơm điện",
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/cach-lam-banh-bong-lan-sua-chua-bang-noi-com-dien-bong-mem-05183", "Bánh bông lan sữa chua nồi cơm điện — Điện máy XANH", "exact"),
    servings: 4, preparationTime: 25, cookingTime: 30, difficulty: "Trung bình",
    equipment: ["Nồi cơm điện", "máy đánh trứng hoặc phới lồng", "rây bột"],
    ingredients: measured(["egg", 4, "quả"], ["flour", 50, "g"], ["cornstarch", 50, "g"], ["milk", 80, "ml"], ["yogurt", 100, "g"], ["sugar", 100, "g"], ["salt", 0.25, "muỗng cà phê"], ["vanilla", 1, "muỗng cà phê"], ["lime", 5, "ml nước cốt"], ["oil", 2, "muỗng canh" ]),
    steps: ["Tách riêng lòng trắng và lòng đỏ vào hai tô sạch, khô. Trộn lòng đỏ với sữa chua, sữa tươi, dầu và khoảng 30 g đường. Rây bột mì và bột bắp vào, khuấy vừa quyện.", "Cho nước cốt chanh vào lòng trắng, đánh đến nổi bọt. Chia 70 g đường còn lại làm 3 lần, đánh đến khi lòng trắng bóng, tạo chóp mềm.", "Trộn 1/3 lòng trắng vào hỗn hợp lòng đỏ cho nhẹ, rồi fold phần còn lại theo động tác vét và hất từ dưới lên để giữ bọt khí.", "Quét dầu mỏng vào lòng nồi cơm điện, đổ bột vào và dàn phẳng. Chọn Cook 3 phút rồi Warm 7 phút; lặp lại một lần, sau đó Cook 2 phút và Warm 5 phút. Để bánh nghỉ thêm 5 phút rồi kiểm tra tăm; nếu còn bột ướt, chạy thêm một chu kỳ ngắn."],
    tips: ["Chu kỳ nhiệt của mỗi nồi khác nhau; mở nắp ít nhất có thể và kiểm tra bánh trước khi lấy ra."],
  },
  "air-fryer-honey-chicken-feet": {
    name: "Chân gà nướng mật ong nồi chiên không dầu",
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/cach-lam-chan-ga-nuong-mat-ong-bang-noi-chien-khong-dau-ngon-14588", "Chân gà nướng mật ong nồi chiên không dầu — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 240, cookingTime: 16, difficulty: "Dễ",
    equipment: ["Nồi chiên không dầu", "cọ phết sốt"],
    ingredients: measured(["chicken-foot", 500, "g"], ["honey", 1.5, "muỗng canh"], ["oil", 1.5, "muỗng canh"], ["oyster-sauce", 0.5, "muỗng cà phê"], ["shrimp-satay", 0.5, "muỗng cà phê"], ["bbq-sauce", 0.5, "muỗng canh"], ["lemongrass", 1.5, "cây"], ["salt", 0.5, "muỗng cà phê"]),
    steps: ["Rửa chân gà với muối loãng, cắt bỏ móng và dùng dao rạch nhẹ dọc phần xương giữa mỗi chân để gia vị thấm. Băm sả.", "Trộn chân gà với dầu, dầu hào, sa tế tôm, sốt thịt nướng và sả. Đậy kín, ướp trong ngăn mát 3–4 giờ.", "Làm nóng nồi chiên theo hướng dẫn của máy. Xếp chân gà thành lớp thoáng, nướng 160°C trong 8 phút.", "Lấy khay ra, quét mật ong lên chân gà, trở mặt rồi nướng thêm 6 phút ở 160°C. Trở mặt lần nữa, nướng thêm khoảng 2 phút; nếu phần dày gần khớp chưa chín kỹ, nướng thêm từng 2–3 phút. Nghỉ vài phút trước khi ăn."],
  },
  "air-fryer-lemon-butter-salmon": {
    name: "Cá hồi nướng giấy bạc sốt bơ tỏi chanh",
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/2-cach-lam-ca-hoi-nuong-giay-bac-bang-noi-chien-khong-dau-13599", "Cá hồi nướng giấy bạc sốt bơ tỏi chanh — Điện máy XANH", "exact"),
    servings: 2, preparationTime: 20, cookingTime: 15, difficulty: "Dễ",
    equipment: ["Nồi chiên không dầu", "giấy bạc", "chảo nhỏ"],
    ingredients: measured(["salmon", 300, "g phi lê"], ["mixed-herbs", 5, "g"], ["butter", 1, "muỗng canh"], ["garlic", 1.5, "muỗng canh băm"], ["oyster-sauce", 2, "muỗng canh"], ["lime", 50, "ml nước cốt"], ["cooking-wine", 1, "muỗng canh", true], ["water", 50, "ml"], ["sugar", 1, "muỗng canh"], ["salt", 0.75, "muỗng cà phê"], ["pepper", 0.75, "muỗng cà phê"]),
    steps: ["Nếu dùng rượu để khử mùi, rửa nhanh cá với nước cốt chanh pha loãng và rượu, tráng lại rồi thấm thật khô. Ướp hai mặt cá với muối, tiêu và lá thơm 15–20 phút.", "Đặt cá lên giấy bạc, gói kín vừa phải. Nướng bằng nồi chiên không dầu ở 175°C khoảng 5–10 phút tùy độ dày; kiểm tra cá chín tơi nhưng còn ẩm.", "Trong lúc cá nướng, đun chảy bơ trên chảo nhỏ, phi tỏi thơm. Thêm nước, nước cốt chanh, đường, dầu hào, phần muối và tiêu còn lại; khuấy đến khi sốt sôi và hơi sánh.", "Mở giấy bạc cẩn thận vì có hơi nóng, chuyển cá ra đĩa rồi rưới sốt bơ tỏi chanh lên trên. Dùng nóng."],
  },
  "air-fryer-sweet-potato-cheese-sticks": {
    name: "Bánh khoai lang que nhân phô mai nồi chiên không dầu",
    source: recipeSource("https://www.dienmayxanh.com/vao-bep/cach-lam-banh-khoai-lang-que-bang-noi-chien-khong-dau-thom-04044", "Bánh khoai lang que bằng nồi chiên không dầu — Điện máy XANH", "exact"),
    servings: 3, preparationTime: 30, cookingTime: 20, difficulty: "Dễ",
    equipment: ["Nồi chiên không dầu", "nồi hấp", "giấy nến", "âu trộn"],
    ingredients: measured(["sweet-potato", 2, "củ"], ["rice-flour", 50, "g"], ["egg", 1, "quả"], ["margarine", 1, "muỗng cà phê"], ["sugar", 30, "g"], ["cheese", 50, "g mozzarella", true]),
    steps: ["Gọt vỏ khoai lang, rửa sạch rồi hấp đến khi mềm. Nghiền khoai thật nhuyễn.", "Trộn khoai với bột gạo, đường, bơ thực vật và trứng. Nhào đến khi hỗn hợp quyện thành khối.", "Nếu dùng mozzarella, cắt thành thanh nhỏ. Lấy một phần bột, miết dẹt, đặt phô mai vào giữa rồi bọc kín và nắn thành que.", "Lót giấy nến trong nồi chiên không dầu. Nướng ở 180°C trong 10 phút, lật mặt bánh rồi nướng thêm 5 phút ở 180°C. Để nguội nhẹ trước khi ăn."],
  },
  "rice-cooker-hainanese-chicken-rice": {
    name: "Cơm gà Hải Nam nấu bằng nồi cơm điện",
    source: recipeSource("https://vn.sharp/sites/default/files/products/documents/Cookbook_KS-COM1893CIB-BK.pdf", "Cơm gà Hải Nam — Sách công thức nồi cơm điện Sharp", "exact"),
    servings: 4, preparationTime: 15, cookingTime: 55, difficulty: "Trung bình",
    equipment: ["Nồi cơm điện có chế độ nấu nhanh và cơm mềm"],
    ingredients: measured(["chicken", 1, "con nguyên con"], ["shallot", 2, "củ"], ["ginger", 4, "lát"], ["ginger-root", 1, "muỗng canh bột nghệ"], ["salt", 1, "muỗng cà phê"], ["rock-sugar", 1, "muỗng cà phê"], ["rice", 500, "g gạo tẻ"], ["pandan-leaf", 1, "bó nhỏ"], ["water", 1, "lượng vừa đủ luộc gà", true]),
    steps: ["Rửa sạch gà và để ráo; bóc vỏ hành tím, thái lát gừng. Vo gạo.", "Cho gà vào nồi cùng hành tím, gừng, bột nghệ, muối, đường phèn và nước vừa đủ. Chọn chế độ nấu nhanh khoảng 40 phút. Kiểm tra gà đã chín hoàn toàn trước khi lấy ra.", "Vớt gà ra để nguội rồi chặt miếng vừa ăn. Giữ nước dùng trong nồi.", "Cho gạo đã vo và lá dứa vào nước dùng. Chọn chế độ cơm mềm hoặc chế độ nấu cơm tương đương của nồi.", "Khi cơm chín, xới ra tô và xếp gà lên trên. Có thể ăn kèm rau và nước chấm."],
    tips: ["Nguồn Sharp dùng một con gà nguyên con và 500 g gạo; lượng nước luộc cần điều chỉnh theo kích thước gà và dung tích nồi."],
  },
};

for (const recipe of recipes) {
  const data = sourcedRecipeData[recipe.id];
  if (!data) continue;
  if (data.name) recipe.name = data.name;
  if (data.source?.matchType === "exact") recipe.instructionReference = data.source;
  // This URL supports an adapted recipe; it is not the source of the in-app recipe itself.
  recipe.verificationStatus = "adapted";
  recipe.servings = data.servings;
  recipe.preparationTime = data.preparationTime;
  recipe.cookingTime = data.cookingTime;
  recipe.totalTime = data.preparationTime + data.cookingTime;
  recipe.minutes = recipe.totalTime;
  recipe.difficulty = data.difficulty;
  if (data.equipment) recipe.equipment = data.equipment;
  recipe.ingredients = data.ingredients;
  recipe.required = data.ingredients.filter((ingredient) => !ingredient.optional).map((ingredient) => ingredient.ingredientId);
  recipe.optional = data.ingredients.filter((ingredient) => ingredient.optional).map((ingredient) => ingredient.ingredientId);
  recipe.steps = data.steps.map((instruction, index) => ({ order: index + 1, instruction, ...(data.stepDurations?.[index] ? { durationMinutes: data.stepDurations[index]! } : {}) }));
  recipe.tips = data.tips ?? [];
}
export const emojiFor = (id: string) =>
  ingredients.find((i) => i.id === id)?.emoji ?? "🥗";
export const nameFor = (id: string) =>
  ingredients.find((i) => i.id === id)?.name ?? id;
