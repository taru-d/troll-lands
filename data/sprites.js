// ============================================================
// SPRITES: tiny pixel drawings, one character per pixel.
//
// Each character is a colour from the PICO-8 palette below.
// "." means transparent. Every row in a sprite must be the same length.
//
// To swap in real art later: add a PNG to assets/sprites/ and give the
// sprite an `image` field, e.g.  ashLad: { image: "assets/sprites/ash-lad.png", w: 16, h: 16 }
// ============================================================

// Endesga 32 palette (https://lospec.com/palette-list/endesga-32)
// Each sprite character maps to one colour. The first 16 keys match the
// old PICO-8 keys, so older drawings still work.
export const palette = {
  "0": "#181425", // near black
  "1": "#262b44", // dark navy
  "2": "#68386c", // plum
  "3": "#3e8948", // forest green
  "4": "#b86f50", // brown
  "5": "#5a6988", // slate
  "6": "#c0cbdc", // light grey
  "7": "#ffffff", // white
  "8": "#e43b44", // red
  "9": "#f77622", // orange
  "a": "#fee761", // yellow
  "b": "#63c74d", // grass green
  "c": "#0099db", // blue
  "d": "#8b9bb4", // grey-blue (troll skin)
  "e": "#f6757a", // pink
  "f": "#e8b796", // peach skin
  "g": "#265c42", // deep green
  "h": "#193c3e", // darkest green
  "i": "#733e39", // dark brown
  "j": "#3e2731", // darkest brown
  "k": "#e4a672", // tan / dirt
  "l": "#ead4aa", // cream
  "m": "#124e89", // deep blue
  "n": "#2ce8f5", // cyan
  "o": "#3a4466", // dark slate
  "p": "#a22633", // dark red
  "q": "#be4a2f", // rust
  "r": "#d77643", // light rust
  "s": "#feae34", // gold
  "t": "#c28569", // dusty brown
  "u": "#b55088", // magenta
  "v": "#ff0044"  // hot red
};

export const sprites = {
  // ---- The three hero looks the player can choose from (16 x 16) ----
  hero1: {
    label: "Your hero",
    rows: [
      "......4444......",
      "....44444444....",
      "...4444444444...",
      "...44ffffff44...",
      "...4ff1ff1ff4...",
      "....f6ffffff....",
      "....fff22fff....",
      ".....ffffff.....",
      "....65555556....",
      "...6555555556...",
      "..f.55555555.f..",
      "..f.55555555.f..",
      "....44444444....",
      "....11111111....",
      "....111..111....",
      "...444....444..."
    ]
  },
  hero2: {
    label: "Your hero",
    rows: [
      "......9999......",
      "....99999999....",
      "...9999999999...",
      "...99ffffff99...",
      "...9ff1ff1ff9...",
      "..99ffffffff99..",
      "..9.fffeefff.9..",
      "..9..ffffff..9..",
      "..a.33333333.a..",
      "...3333333333...",
      "..f.33333333.f..",
      "..f3333333333f..",
      "..333333333333..",
      "...3333333333...",
      ".....11..11.....",
      "....444..444...."
    ]
  },

  hero3: {
    label: "Your hero",
    rows: [
      ".....000000.....",
      "....00000000....",
      "...0000000000...",
      "...00tttttt00...",
      "...0tt1tt1tt0...",
      "....tttttttt....",
      "....ttt22ttt....",
      ".....tttttt.....",
      "....ssmmmmss....",
      "...mmccccccmm...",
      "..t.cccccccc.t..",
      "..t.cccccccc.t..",
      "....iiiiiiii....",
      "....11111111....",
      "....111..111....",
      "...jjj....jjj..."
    ]
  },

  // ---- Thor, with his hammer raised (20 x 20) ----
  thor: {
    label: "Thor, holding up his hammer",
    rows: [
      "......6666.....5555.",
      ".....666666....5665.",
      "....66666666...5555.",
      "....ffffffff....44..",
      "....f1ffff1f....44..",
      "....ffffffff....44..",
      "...88ff88ff88...44..",
      "...8888888888...ff..",
      "...8888888888..cc...",
      "..cc88888888ccc.....",
      ".ccccc8888ccccc.....",
      ".cc.cccccccc.cc.....",
      ".ff.cccccccc........",
      "....44444444........",
      "....444aa444........",
      "....11111111........",
      "....111..111........",
      "....111..111........",
      "...444....444.......",
      "...................."
    ]
  },

  // ---- Trolls ----
  // The Stortroll, with three Småtroll clinging on (24 x 22)
  stortroll: {
    label: "The Stortroll, with Småtroll clinging to him",
    rows: [
      "..........eee...........",
      ".........e0e0e..........",
      "..........eee...........",
      "........22222222........",
      ".......2dddddddd2.......",
      "......2dddddddddd2......",
      "......2dda0dda0dd2......",
      "......2dddd44dddd2......",
      "....2ddddd4444ddddd2....",
      "....2dd2777777772dd2....",
      ".....2dd22222222dd2.....",
      "..eee.2dddddddddd2.eee..",
      ".e0e02dddddddddddd2e0e0.",
      ".eee2dddddddddddddd2eee.",
      "..d2dddddddddddddddd2d..",
      ".dd2dddddddddddddddd2dd.",
      ".dd2dddd2dddddd2dddd2dd.",
      ".22.2ddd2dddddd2ddd2.22.",
      "....2dddddddddddddd2....",
      "....2ddddd2222ddddd2....",
      "....2dddd2....2dddd2....",
      "...2222222....2222222..."
    ]
  },
  // A single Småtroll (8 x 8)
  smatroll: {
    label: "A Småtroll",
    rows: [
      "..eeee..",
      ".eeeeee.",
      ".e0ee0e.",
      ".eeeeee.",
      "..e77e..",
      ".eeeeee.",
      "e.eeee.e",
      "..e..e.."
    ]
  },
  // The Jotun peeking over the mountains (32 x 16)
  jotun: {
    label: "The Jotun, watching from behind the mountains",
    rows: [
      ".66..........................66.",
      ".666........................666.",
      "..666......................666..",
      "...666....111111111111....666...",
      "....666111111111111111111666....",
      ".....1111111111111111111111.....",
      "....111188111111111111881111....",
      "....111888811111111118888111....",
      "....111111111111111111111111....",
      "....111111111122221111111111....",
      "....111272727272727272727111....",
      "....111122222222222222221111....",
      ".111111111111111111111111111111.",
      "11111111111111111111111111111111",
      "11111111111111111111111111111111",
      "11111111111111111111111111111111"
    ]
  },

  // ---- Modern forms ----
  // The Stortroll as an influencer: slick hair, purple jacket, phone held up (16 x 20)
  influencer: {
    label: "The Stortroll as an influencer, holding up his phone",
    rows: [
      "....ssssssss....",
      "...ssaasssssss..",
      "...ssffffffss...",
      "...sf00ff00fs...",
      "....ffffffff....",
      "....fff88fff....",
      ".....ffffff.....",
      "......ffff......",
      "....uuu77uuu....",
      "...uuuu77uuuu.11",
      "..uuuuu77uuuuu1n",
      "..uu.uu77uu.uu11",
      "..ff.uuuuuu..f..",
      ".....uuuuuu.....",
      ".....222222.....",
      ".....11..11.....",
      ".....11..11.....",
      ".....11..11.....",
      ".....11..11.....",
      "....000..000...."
    ]
  },
  // The ring light that floats behind him (16 x 16)
  ringLight: {
    label: "A ring light",
    rows: [
      ".....777777.....",
      "...77llllll77...",
      "..7ll......ll7..",
      ".7l..........l7.",
      ".7l..........l7.",
      "7l............l7",
      "7l............l7",
      "7l............l7",
      "7l............l7",
      "7l............l7",
      ".7l..........l7.",
      ".7l..........l7.",
      "..7ll......ll7..",
      "...77llllll77...",
      ".....777777.....",
      ".......55......."
    ]
  },
  // A grey bot account: a blank profile icon (10 x 10)
  bot: {
    label: "A grey bot account",
    rows: [
      "..666666..",
      ".66555566.",
      "6655005566",
      "6655555566",
      "6655005566",
      "6650550566",
      "6665555666",
      ".66655666.",
      "..666666..",
      ".........."
    ]
  },

  // ---- Tools ----
  stillStone: {
    label: "The Still Stone",
    rows: [
      "....5555....",
      "..55666655..",
      ".5666766665.",
      ".5667666665.",
      "556666666655",
      "566666666665",
      "566666666665",
      ".5566666655.",
      "..55555555..",
      "............"
    ]
  },

  // ---- Props ----
  bell: {
    label: "The bell of Tingby",
    rows: [
      ".....44.....",
      "....aaaa....",
      "...aaaaa9...",
      "...aaaaa9...",
      "..aaaaaaa9..",
      "..aaaaaaa9..",
      "..aaaaaaa9..",
      ".aaaaaaaaa9.",
      "aaaaaaaaaaa9",
      "999999999999",
      ".....44.....",
      "......4....."
    ]
  }
};
