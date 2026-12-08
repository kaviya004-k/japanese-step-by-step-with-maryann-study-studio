// Complete Gojuon (46 basic kana, 5-column aligned with null placeholders),
// Dakuten/Handakuten (25), and Yoon combinations.

export const HIRAGANA_BASIC = [
  // Vowels
  { id: 'h-a', char: 'あ', romaji: 'a', row: 'a', mnemonic: 'Looks like an "A" with a looped tail.', example: { word: 'あめ', romaji: 'ame', meaning: 'rain / candy' } },
  { id: 'h-i', char: 'い', romaji: 'i', row: 'a', mnemonic: 'Two vertical eels swimming side by side ("ee").', example: { word: 'いぬ', romaji: 'inu', meaning: 'dog' } },
  { id: 'h-u', char: 'う', romaji: 'u', row: 'a', mnemonic: 'A sideways "U" getting punched ("oo!").', example: { word: 'うみ', romaji: 'umi', meaning: 'sea / ocean' } },
  { id: 'h-e', char: 'え', romaji: 'e', row: 'a', mnemonic: 'An exotic bird with its wing outstretched.', example: { word: 'えき', romaji: 'eki', meaning: 'train station' } },
  { id: 'h-o', char: 'お', romaji: 'o', row: 'a', mnemonic: 'A golfer swinging — "Oh!" as the ball flies.', example: { word: 'おちゃ', romaji: 'ocha', meaning: 'green tea' } },
  // K
  { id: 'h-ka', char: 'か', romaji: 'ka', row: 'ka', mnemonic: 'A sharp katana blade cutting a stick.', example: { word: 'かさ', romaji: 'kasa', meaning: 'umbrella' } },
  { id: 'h-ki', char: 'き', romaji: 'ki', row: 'ka', mnemonic: 'Shaped like an old-fashioned skeleton key.', example: { word: 'き', romaji: 'ki', meaning: 'tree' } },
  { id: 'h-ku', char: 'く', romaji: 'ku', row: 'ka', mnemonic: 'A cuckoo bird beak facing left.', example: { word: 'くも', romaji: 'kumo', meaning: 'cloud' } },
  { id: 'h-ke', char: 'け', romaji: 'ke', row: 'ka', mnemonic: 'Looks like a wooden keg seen from the side.', example: { word: 'けさ', romaji: 'kesa', meaning: 'this morning' } },
  { id: 'h-ko', char: 'こ', romaji: 'ko', row: 'ka', mnemonic: 'Two koi fish swimming in a circle.', example: { word: 'こえ', romaji: 'koe', meaning: 'voice' } },
  // S
  { id: 'h-sa', char: 'さ', romaji: 'sa', row: 'sa', mnemonic: 'A samurai kneeling on a tatami mat.', example: { word: 'さくら', romaji: 'sakura', meaning: 'cherry blossom' } },
  { id: 'h-shi', char: 'し', romaji: 'shi', row: 'sa', mnemonic: 'A fishing hook — "She" caught a fish.', example: { word: 'しろ', romaji: 'shiro', meaning: 'white / castle' } },
  { id: 'h-su', char: 'す', romaji: 'su', row: 'sa', mnemonic: 'A swirl of soup on a chopstick.', example: { word: 'すし', romaji: 'sushi', meaning: 'sushi' } },
  { id: 'h-se', char: 'せ', romaji: 'se', row: 'sa', mnemonic: 'A mouth saying something.', example: { word: 'せかい', romaji: 'sekai', meaning: 'world' } },
  { id: 'h-so', char: 'そ', romaji: 'so', row: 'sa', mnemonic: 'A zigzag stitch sewn by a needle.', example: { word: 'そら', romaji: 'sora', meaning: 'sky' } },
  // T
  { id: 'h-ta', char: 'た', romaji: 'ta', row: 'ta', mnemonic: 'Literally spells "ta" — a "t" next to "a".', example: { word: 'たべる', romaji: 'taberu', meaning: 'to eat' } },
  { id: 'h-chi', char: 'ち', romaji: 'chi', row: 'ta', mnemonic: 'Looks like a number 5 — think "chi-five".', example: { word: 'ちず', romaji: 'chizu', meaning: 'map' } },
  { id: 'h-tsu', char: 'つ', romaji: 'tsu', row: 'ta', mnemonic: 'A giant tsunami wave curling forward.', example: { word: 'つき', romaji: 'tsuki', meaning: 'moon' } },
  { id: 'h-te', char: 'て', romaji: 'te', row: 'ta', mnemonic: 'A dog tail wagging under a bench.', example: { word: 'てがみ', romaji: 'tegami', meaning: 'letter' } },
  { id: 'h-to', char: 'と', romaji: 'to', row: 'ta', mnemonic: 'A splinter stuck in a toe.', example: { word: 'とり', romaji: 'tori', meaning: 'bird' } },
  // N
  { id: 'h-na', char: 'な', romaji: 'na', row: 'na', mnemonic: 'A nun bowing before a cross.', example: { word: 'なつ', romaji: 'natsu', meaning: 'summer' } },
  { id: 'h-ni', char: 'に', romaji: 'ni', row: 'na', mnemonic: 'A knee cap beside a shinbone.', example: { word: 'にほん', romaji: 'nihon', meaning: 'Japan' } },
  { id: 'h-nu', char: 'ぬ', romaji: 'nu', row: 'na', mnemonic: 'Tangled noodles swirling in a bowl.', example: { word: 'ぬの', romaji: 'nuno', meaning: 'cloth' } },
  { id: 'h-ne', char: 'ね', romaji: 'ne', row: 'na', mnemonic: 'A sleeping cat (neko) curled up with a tail.', example: { word: 'ねこ', romaji: 'neko', meaning: 'cat' } },
  { id: 'h-no', char: 'の', romaji: 'no', row: 'na', mnemonic: 'A "No Entry" sign spiral.', example: { word: 'のみもの', romaji: 'nomimono', meaning: 'drink' } },
  // H
  { id: 'h-ha', char: 'は', romaji: 'ha', row: 'ha', mnemonic: 'Looks like an uppercase "H" and lowercase "a".', example: { word: 'はな', romaji: 'hana', meaning: 'flower' } },
  { id: 'h-hi', char: 'ひ', romaji: 'hi', row: 'ha', mnemonic: 'A big grinning smile going "hee-hee".', example: { word: 'ひと', romaji: 'hito', meaning: 'person' } },
  { id: 'h-fu', char: 'ふ', romaji: 'fu', row: 'ha', mnemonic: 'Mount Fuji with little clouds around it.', example: { word: 'ふゆ', romaji: 'fuyu', meaning: 'winter' } },
  { id: 'h-he', char: 'へ', romaji: 'he', row: 'ha', mnemonic: 'A mountain peak pointing toward heaven.', example: { word: 'へや', romaji: 'heya', meaning: 'room' } },
  { id: 'h-ho', char: 'ほ', romaji: 'ho', row: 'ha', mnemonic: 'Like は with an extra roof — "ho-ho" chimney.', example: { word: 'ほし', romaji: 'hoshi', meaning: 'star' } },
  // M
  { id: 'h-ma', char: 'ま', romaji: 'ma', row: 'ma', mnemonic: 'A mama with arms out holding a baby.', example: { word: 'まち', romaji: 'machi', meaning: 'town' } },
  { id: 'h-mi', char: 'み', romaji: 'mi', row: 'ma', mnemonic: 'Looks like the number 21 — "Me at 21".', example: { word: 'みず', romaji: 'mizu', meaning: 'water' } },
  { id: 'h-mu', char: 'む', romaji: 'mu', row: 'ma', mnemonic: 'A cow head saying "Mooo".', example: { word: 'むし', romaji: 'mushi', meaning: 'insect' } },
  { id: 'h-me', char: 'め', romaji: 'me', row: 'ma', mnemonic: 'A messy tangle (similar to ぬ without loop).', example: { word: 'め', romaji: 'me', meaning: 'eye' } },
  { id: 'h-mo', char: 'も', romaji: 'mo', row: 'ma', mnemonic: 'A fish hook catching more worms.', example: { word: 'もり', romaji: 'mori', meaning: 'forest' } },
  // Y
  { id: 'h-ya', char: 'や', romaji: 'ya', row: 'ya', mnemonic: 'A yak with curving horns.', example: { word: 'やま', romaji: 'yama', meaning: 'mountain' } },
  null,
  { id: 'h-yu', char: 'ゆ', romaji: 'yu', row: 'ya', mnemonic: 'A tropical fish swimming toward "you".', example: { word: 'ゆき', romaji: 'yuki', meaning: 'snow' } },
  null,
  { id: 'h-yo', char: 'よ', romaji: 'yo', row: 'ya', mnemonic: 'A yo-yo hanging down from a string.', example: { word: 'よる', romaji: 'yoru', meaning: 'night' } },
  // R
  { id: 'h-ra', char: 'ら', romaji: 'ra', row: 'ra', mnemonic: 'A rabbit sitting up with long ears.', example: { word: 'らいねん', romaji: 'rainen', meaning: 'next year' } },
  { id: 'h-ri', char: 'り', romaji: 'ri', row: 'ra', mnemonic: 'Two reeds swaying gently in the wind.', example: { word: 'りんご', romaji: 'ringo', meaning: 'apple' } },
  { id: 'h-ru', char: 'る', romaji: 'ru', row: 'ra', mnemonic: 'A hand holding a ruby in a loop.', example: { word: 'るす', romaji: 'rusu', meaning: 'away from home' } },
  { id: 'h-re', char: 'れ', romaji: 're', row: 'ra', mnemonic: 'A reindeer kicking out its hind leg.', example: { word: 'れい', romaji: 'rei', meaning: 'zero / bow' } },
  { id: 'h-ro', char: 'ろ', romaji: 'ro', row: 'ra', mnemonic: 'Like る without the ruby — a lonely road.', example: { word: 'ろく', romaji: 'roku', meaning: 'six' } },
  // W + N
  { id: 'h-wa', char: 'わ', romaji: 'wa', row: 'wa', mnemonic: 'A wasp clinging to a thin vertical stem.', example: { word: 'わたし', romaji: 'watashi', meaning: 'I / me' } },
  null,
  null,
  null,
  { id: 'h-wo', char: 'を', romaji: 'o / wo', row: 'wa', mnemonic: 'Used solely as the direct object particle.', example: { word: 'みずをのむ', romaji: 'mizu o nomu', meaning: 'to drink water' } },
  { id: 'h-n', char: 'ん', romaji: 'n', row: 'n', mnemonic: 'Looks just like a cursive lowercase "n".', example: { word: 'ほん', romaji: 'hon', meaning: 'book' } },
  null,
  null,
  null,
  null,
];

export const KATAKANA_BASIC = [
  // Vowels
  { id: 'k-a', char: 'ア', romaji: 'a', row: 'a', mnemonic: 'An axe blade tilted to the right.', example: { word: 'アイス', romaji: 'aisu', meaning: 'ice cream' } },
  { id: 'k-i', char: 'イ', romaji: 'i', row: 'a', mnemonic: 'An easel standing upright.', example: { word: 'イヌ', romaji: 'inu', meaning: 'dog (katakana)' } },
  { id: 'k-u', char: 'ウ', romaji: 'u', row: 'a', mnemonic: 'A pointed roof over a cup ("oo").', example: { word: 'ウイスキー', romaji: 'uisukii', meaning: 'whisky' } },
  { id: 'k-e', char: 'エ', romaji: 'e', row: 'a', mnemonic: 'An engineering I-beam girder.', example: { word: 'エレベーター', romaji: 'erebeetaa', meaning: 'elevator' } },
  { id: 'k-o', char: 'オ', romaji: 'o', row: 'a', mnemonic: 'An opera singer bowing with arms out.', example: { word: 'オレンジ', romaji: 'orenji', meaning: 'orange' } },
  // K
  { id: 'k-ka', char: 'カ', romaji: 'ka', row: 'ka', mnemonic: 'Sharp angular version of hiragana か.', example: { word: 'カメラ', romaji: 'kamera', meaning: 'camera' } },
  { id: 'k-ki', char: 'キ', romaji: 'ki', row: 'ka', mnemonic: 'Angular skeleton key without the bottom loop.', example: { word: 'キウイ', romaji: 'kiui', meaning: 'kiwi' } },
  { id: 'k-ku', char: 'ク', romaji: 'ku', row: 'ka', mnemonic: 'A long cook’s knife blade.', example: { word: 'クラス', romaji: 'kurasu', meaning: 'class' } },
  { id: 'k-ke', char: 'ケ', romaji: 'ke', row: 'ka', mnemonic: 'Looks like a tilted capital "K".', example: { word: 'ケーキ', romaji: 'keeki', meaning: 'cake' } },
  { id: 'k-ko', char: 'コ', romaji: 'ko', row: 'ka', mnemonic: 'Two sharp corners of a box.', example: { word: 'コーヒー', romaji: 'koohii', meaning: 'coffee' } },
  // S
  { id: 'k-sa', char: 'サ', romaji: 'sa', row: 'sa', mnemonic: 'Two sardine skewers crossing.', example: { word: 'サラダ', romaji: 'sarada', meaning: 'salad' } },
  { id: 'k-shi', char: 'シ', romaji: 'shi', row: 'sa', mnemonic: 'A smiling face looking UP and right (vs ツ).', example: { word: 'シャツ', romaji: 'shatsu', meaning: 'shirt' } },
  { id: 'k-su', char: 'ス', romaji: 'su', row: 'sa', mnemonic: 'A superhero swooping in.', example: { word: 'スープ', romaji: 'suupu', meaning: 'soup' } },
  { id: 'k-se', char: 'セ', romaji: 'se', row: 'sa', mnemonic: 'Sharp angular version of hiragana せ.', example: { word: 'セーター', romaji: 'seetaa', meaning: 'sweater' } },
  { id: 'k-so', char: 'ソ', romaji: 'so', row: 'sa', mnemonic: 'One dot and a long downward stroke (vs ン).', example: { word: 'ソファ', romaji: 'sofa', meaning: 'sofa' } },
  // T
  { id: 'k-ta', char: 'タ', romaji: 'ta', row: 'ta', mnemonic: 'A taco shell with filling inside.', example: { word: 'タクシー', romaji: 'takushii', meaning: 'taxi' } },
  { id: 'k-chi', char: 'チ', romaji: 'chi', row: 'ta', mnemonic: 'A cheerleader doing a high kick.', example: { word: 'チーズ', romaji: 'chiizu', meaning: 'cheese' } },
  { id: 'k-tsu', char: 'ツ', romaji: 'tsu', row: 'ta', mnemonic: 'Two drops falling straight DOWN (vs シ).', example: { word: 'ツアー', romaji: 'tsuaa', meaning: 'tour' } },
  { id: 'k-te', char: 'テ', romaji: 'te', row: 'ta', mnemonic: 'A telephone pole with two crossbars.', example: { word: 'テレビ', romaji: 'terebi', meaning: 'television' } },
  { id: 'k-to', char: 'ト', romaji: 'to', row: 'ta', mnemonic: 'A totem pole with a single branch.', example: { word: 'トマト', romaji: 'tomato', meaning: 'tomato' } },
  // N
  { id: 'k-na', char: 'ナ', romaji: 'na', row: 'na', mnemonic: 'A narwhal horn crossing a wave.', example: { word: 'ナイフ', romaji: 'naifu', meaning: 'knife' } },
  { id: 'k-ni', char: 'ニ', romaji: 'ni', row: 'na', mnemonic: 'Two needles stacked horizontally.', example: { word: 'ニュース', romaji: 'nyuusu', meaning: 'news' } },
  { id: 'k-nu', char: 'ヌ', romaji: 'nu', row: 'na', mnemonic: 'Chopsticks picking up noodles.', example: { word: 'ヌードル', romaji: 'nuudoru', meaning: 'noodle' } },
  { id: 'k-ne', char: 'ネ', romaji: 'ne', row: 'na', mnemonic: 'A nest perched on a tree branch.', example: { word: 'ネクタイ', romaji: 'nekutai', meaning: 'necktie' } },
  { id: 'k-no', char: 'ノ', romaji: 'no', row: 'na', mnemonic: 'One single slash — "No!"', example: { word: 'ノート', romaji: 'nooto', meaning: 'notebook' } },
  // H
  { id: 'k-ha', char: 'ハ', romaji: 'ha', row: 'ha', mnemonic: 'A pitched roof over a house ("ha").', example: { word: 'ハンバーガー', romaji: 'hanbaagaa', meaning: 'hamburger' } },
  { id: 'k-hi', char: 'ヒ', romaji: 'hi', row: 'ha', mnemonic: 'He is leaning against a wall.', example: { word: 'ヒント', romaji: 'hinto', meaning: 'hint' } },
  { id: 'k-fu', char: 'フ', romaji: 'fu', row: 'ha', mnemonic: 'A hawk beak swooping ("fooo").', example: { word: 'フルーツ', romaji: 'furuutsu', meaning: 'fruit' } },
  { id: 'k-he', char: 'ヘ', romaji: 'he', row: 'ha', mnemonic: 'Identical to hiragana へ!', example: { word: 'ヘリコプター', romaji: 'herikoputaa', meaning: 'helicopter' } },
  { id: 'k-ho', char: 'ホ', romaji: 'ho', row: 'ha', mnemonic: 'A holy cross with sparkle marks.', example: { word: 'ホテル', romaji: 'hoteru', meaning: 'hotel' } },
  // M
  { id: 'k-ma', char: 'マ', romaji: 'ma', row: 'ma', mnemonic: 'A manta ray gliding smoothly.', example: { word: 'マップ', romaji: 'mappu', meaning: 'map' } },
  { id: 'k-mi', char: 'ミ', romaji: 'mi', row: 'ma', mnemonic: 'Three missile streaks flying.', example: { word: 'ミルク', romaji: 'miruku', meaning: 'milk' } },
  { id: 'k-mu', char: 'ム', romaji: 'mu', row: 'ma', mnemonic: 'A mountain tent pitched on a slope.', example: { word: 'ムード', romaji: 'muudo', meaning: 'mood' } },
  { id: 'k-me', char: 'メ', romaji: 'me', row: 'ma', mnemonic: 'An X-shaped scar over an eye (me).', example: { word: 'メニュー', romaji: 'menyuu', meaning: 'menu' } },
  { id: 'k-mo', char: 'モ', romaji: 'mo', row: 'ma', mnemonic: 'Angular sibling of hiragana も.', example: { word: 'メモ', romaji: 'memo', meaning: 'memo' } },
  // Y
  { id: 'k-ya', char: 'ヤ', romaji: 'ya', row: 'ya', mnemonic: 'Angular version of hiragana や.', example: { word: 'ヤシ', romaji: 'yashi', meaning: 'palm tree' } },
  null,
  { id: 'k-yu', char: 'ユ', romaji: 'yu', row: 'ya', mnemonic: 'A U-boat periscope poking up.', example: { word: 'ユニーク', romaji: 'yuniiku', meaning: 'unique' } },
  null,
  { id: 'k-yo', char: 'ヨ', romaji: 'yo', row: 'ya', mnemonic: 'A shelf holding yoga mats.', example: { word: 'ヨーグルト', romaji: 'yooguruto', meaning: 'yogurt' } },
  // R
  { id: 'k-ra', char: 'ラ', romaji: 'ra', row: 'ra', mnemonic: 'A rocking chair tilted back.', example: { word: 'ラジオ', romaji: 'rajio', meaning: 'radio' } },
  { id: 'k-ri', char: 'リ', romaji: 'ri', row: 'ra', mnemonic: 'Nearly identical to hiragana り.', example: { word: 'リズム', romaji: 'rizumu', meaning: 'rhythm' } },
  { id: 'k-ru', char: 'ル', romaji: 'ru', row: 'ra', mnemonic: 'Two tree roots spreading out.', example: { word: 'ルール', romaji: 'ruuru', meaning: 'rule' } },
  { id: 'k-re', char: 'レ', romaji: 're', row: 'ra', mnemonic: 'A sharp razor edge.', example: { word: 'レモン', romaji: 'remon', meaning: 'lemon' } },
  { id: 'k-ro', char: 'ロ', romaji: 'ro', row: 'ra', mnemonic: 'A square robot mouth.', example: { word: 'ロボット', romaji: 'robotto', meaning: 'robot' } },
  // W + N
  { id: 'k-wa', char: 'ワ', romaji: 'wa', row: 'wa', mnemonic: 'A wine glass seen in profile.', example: { word: 'ワイン', romaji: 'wain', meaning: 'wine' } },
  null,
  null,
  null,
  { id: 'k-wo', char: 'ヲ', romaji: 'o / wo', row: 'wa', mnemonic: 'Rarely used outside stylized names.', example: { word: 'ヲタク', romaji: 'otaku', meaning: 'enthusiast' } },
  { id: 'k-n', char: 'ン', romaji: 'n', row: 'n', mnemonic: 'One dot sweeping UPWARD (vs ソ).', example: { word: 'パン', romaji: 'pan', meaning: 'bread' } },
  null,
  null,
  null,
  null,
];

export const HIRAGANA_DAKUTEN = [
  { id: 'hd-ga', char: 'が', romaji: 'ga', mnemonic: 'か + dakuten (゛) voices K → G.' },
  { id: 'hd-gi', char: 'ぎ', romaji: 'gi', mnemonic: 'き + dakuten (゛) voices K → G.' },
  { id: 'hd-gu', char: 'ぐ', romaji: 'gu', mnemonic: 'く + dakuten (゛) voices K → G.' },
  { id: 'hd-ge', char: 'げ', romaji: 'ge', mnemonic: 'け + dakuten (゛) voices K → G.' },
  { id: 'hd-go', char: 'ご', romaji: 'go', mnemonic: 'こ + dakuten (゛) voices K → G.' },

  { id: 'hd-za', char: 'ざ', romaji: 'za', mnemonic: 'さ + dakuten (゛) voices S → Z.' },
  { id: 'hd-ji', char: 'じ', romaji: 'ji', mnemonic: 'し + dakuten (゛) becomes ji.' },
  { id: 'hd-zu', char: 'ず', romaji: 'zu', mnemonic: 'す + dakuten (゛) voices S → Z.' },
  { id: 'hd-ze', char: 'ぜ', romaji: 'ze', mnemonic: 'せ + dakuten (゛) voices S → Z.' },
  { id: 'hd-zo', char: 'ぞ', romaji: 'zo', mnemonic: 'そ + dakuten (゛) voices S → Z.' },

  { id: 'hd-da', char: 'だ', romaji: 'da', mnemonic: 'た + dakuten (゛) voices T → D.' },
  { id: 'hd-ji2', char: 'ぢ', romaji: 'ji / di', mnemonic: 'ち + dakuten (゛) — rare, sounds like ji.' },
  { id: 'hd-zu2', char: 'づ', romaji: 'zu / du', mnemonic: 'つ + dakuten (゛) — rare, sounds like zu.' },
  { id: 'hd-de', char: 'で', romaji: 'de', mnemonic: 'て + dakuten (゛) voices T → D.' },
  { id: 'hd-do', char: 'ど', romaji: 'do', mnemonic: 'と + dakuten (゛) voices T → D.' },

  { id: 'hd-ba', char: 'ば', romaji: 'ba', mnemonic: 'は + dakuten (゛) voices H → B.' },
  { id: 'hd-bi', char: 'び', romaji: 'bi', mnemonic: 'ひ + dakuten (゛) voices H → B.' },
  { id: 'hd-bu', char: 'ぶ', romaji: 'bu', mnemonic: 'ふ + dakuten (゛) voices F → B.' },
  { id: 'hd-be', char: 'べ', romaji: 'be', mnemonic: 'へ + dakuten (゛) voices H → B.' },
  { id: 'hd-bo', char: 'ぼ', romaji: 'bo', mnemonic: 'ほ + dakuten (゛) voices H → B.' },

  { id: 'hd-pa', char: 'ぱ', romaji: 'pa', mnemonic: 'は + handakuten (゜) turns H → P.' },
  { id: 'hd-pi', char: 'ぴ', romaji: 'pi', mnemonic: 'ひ + handakuten (゜) turns H → P.' },
  { id: 'hd-pu', char: 'ぷ', romaji: 'pu', mnemonic: 'ふ + handakuten (゜) turns F → P.' },
  { id: 'hd-pe', char: 'ぺ', romaji: 'pe', mnemonic: 'へ + handakuten (゜) turns H → P.' },
  { id: 'hd-po', char: 'ぽ', romaji: 'po', mnemonic: 'ほ + handakuten (゜) turns H → P.' },
];

export const KATAKANA_DAKUTEN = [
  { id: 'kd-ga', char: 'ガ', romaji: 'ga', mnemonic: 'カ + dakuten (゛) voices K → G.' },
  { id: 'kd-gi', char: 'ギ', romaji: 'gi', mnemonic: 'キ + dakuten (゛) voices K → G.' },
  { id: 'kd-gu', char: 'グ', romaji: 'gu', mnemonic: 'ク + dakuten (゛) voices K → G.' },
  { id: 'kd-ge', char: 'ゲ', romaji: 'ge', mnemonic: 'ケ + dakuten (゛) voices K → G.' },
  { id: 'kd-go', char: 'ゴ', romaji: 'go', mnemonic: 'コ + dakuten (゛) voices K → G.' },

  { id: 'kd-za', char: 'ザ', romaji: 'za', mnemonic: 'サ + dakuten (゛) voices S → Z.' },
  { id: 'kd-ji', char: 'ジ', romaji: 'ji', mnemonic: 'シ + dakuten (゛) becomes ji.' },
  { id: 'kd-zu', char: 'ズ', romaji: 'zu', mnemonic: 'ス + dakuten (゛) voices S → Z.' },
  { id: 'kd-ze', char: 'ゼ', romaji: 'ze', mnemonic: 'セ + dakuten (゛) voices S → Z.' },
  { id: 'kd-zo', char: 'ゾ', romaji: 'zo', mnemonic: 'ソ + dakuten (゛) voices S → Z.' },

  { id: 'kd-da', char: 'ダ', romaji: 'da', mnemonic: 'タ + dakuten (゛) voices T → D.' },
  { id: 'kd-ji2', char: 'ヂ', romaji: 'ji / di', mnemonic: 'チ + dakuten (゛).' },
  { id: 'kd-zu2', char: 'ヅ', romaji: 'zu / du', mnemonic: 'ツ + dakuten (゛).' },
  { id: 'kd-de', char: 'デ', romaji: 'de', mnemonic: 'テ + dakuten (゛) voices T → D.' },
  { id: 'kd-do', char: 'ド', romaji: 'do', mnemonic: 'ト + dakuten (゛) voices T → D.' },

  { id: 'kd-ba', char: 'バ', romaji: 'ba', mnemonic: 'ハ + dakuten (゛) voices H → B.' },
  { id: 'kd-bi', char: 'ビ', romaji: 'bi', mnemonic: 'ヒ + dakuten (゛) voices H → B.' },
  { id: 'kd-bu', char: 'ブ', romaji: 'bu', mnemonic: 'フ + dakuten (゛) voices F → B.' },
  { id: 'kd-be', char: 'ベ', romaji: 'be', mnemonic: 'ヘ + dakuten (゛) voices H → B.' },
  { id: 'kd-bo', char: 'ボ', romaji: 'bo', mnemonic: 'ホ + dakuten (゛) voices H → B.' },

  { id: 'kd-pa', char: 'パ', romaji: 'pa', mnemonic: 'ハ + handakuten (゜) turns H → P.' },
  { id: 'kd-pi', char: 'ピ', romaji: 'pi', mnemonic: 'ヒ + handakuten (゜) turns H → P.' },
  { id: 'kd-pu', char: 'プ', romaji: 'pu', mnemonic: 'フ + handakuten (゜) turns F → P.' },
  { id: 'kd-pe', char: 'ペ', romaji: 'pe', mnemonic: 'ヘ + handakuten (゜) turns H → P.' },
  { id: 'kd-po', char: 'ポ', romaji: 'po', mnemonic: 'ホ + handakuten (゜) turns H → P.' },
];

export const HIRAGANA_YOON = [
  { id: 'hy-kya', char: 'きゃ', romaji: 'kya' },
  { id: 'hy-kyu', char: 'きゅ', romaji: 'kyu' },
  { id: 'hy-kyo', char: 'きょ', romaji: 'kyo' },
  { id: 'hy-sha', char: 'しゃ', romaji: 'sha' },
  { id: 'hy-shu', char: 'しゅ', romaji: 'shu' },
  { id: 'hy-sho', char: 'しょ', romaji: 'sho' },
  { id: 'hy-cha', char: 'ちゃ', romaji: 'cha' },
  { id: 'hy-chu', char: 'ちゅ', romaji: 'chu' },
  { id: 'hy-cho', char: 'ちょ', romaji: 'cho' },
  { id: 'hy-nya', char: 'にゃ', romaji: 'nya' },
  { id: 'hy-nyu', char: 'にゅ', romaji: 'nyu' },
  { id: 'hy-nyo', char: 'にょ', romaji: 'nyo' },
  { id: 'hy-hya', char: 'ひゃ', romaji: 'hya' },
  { id: 'hy-hyu', char: 'ひゅ', romaji: 'hyu' },
  { id: 'hy-hyo', char: 'ひょ', romaji: 'hyo' },
  { id: 'hy-mya', char: 'みゃ', romaji: 'mya' },
  { id: 'hy-myu', char: 'みゅ', romaji: 'myu' },
  { id: 'hy-myo', char: 'みょ', romaji: 'myo' },
  { id: 'hy-rya', char: 'りゃ', romaji: 'rya' },
  { id: 'hy-ryu', char: 'りゅ', romaji: 'ryu' },
  { id: 'hy-ryo', char: 'りょ', romaji: 'ryo' },
  { id: 'hy-gya', char: 'ぎゃ', romaji: 'gya' },
  { id: 'hy-gyu', char: 'ぎゅ', romaji: 'gyu' },
  { id: 'hy-gyo', char: 'ぎょ', romaji: 'gyo' },
  { id: 'hy-ja', char: 'じゃ', romaji: 'ja' },
  { id: 'hy-ju', char: 'じゅ', romaji: 'ju' },
  { id: 'hy-jo', char: 'じょ', romaji: 'jo' },
  { id: 'hy-bya', char: 'びゃ', romaji: 'bya' },
  { id: 'hy-byu', char: 'びゅ', romaji: 'byu' },
  { id: 'hy-byo', char: 'びょ', romaji: 'byo' },
  { id: 'hy-pya', char: 'ぴゃ', romaji: 'pya' },
  { id: 'hy-pyu', char: 'ぴゅ', romaji: 'pyu' },
  { id: 'hy-pyo', char: 'ぴょ', romaji: 'pyo' },
];

export const KATAKANA_YOON = HIRAGANA_YOON.map((item, idx) => {
  const katakanaChars = [
    'キャ', 'キュ', 'キョ',
    'シャ', 'シュ', 'ショ',
    'チャ', 'チュ', 'チョ',
    'ニャ', 'ニュ', 'ニョ',
    'ヒャ', 'ヒュ', 'ヒョ',
    'ミャ', 'ミュ', 'ミョ',
    'リャ', 'リュ', 'リョ',
    'ギャ', 'ギュ', 'ギョ',
    'ジャ', 'ジュ', 'ジョ',
    'ビャ', 'ビュ', 'ビョ',
    'ピャ', 'ピュ', 'ピョ',
  ];
  return {
    id: item.id.replace('hy-', 'ky-'),
    char: katakanaChars[idx],
    romaji: item.romaji,
  };
});

export const ALL_KANA_LIST = [
  ...HIRAGANA_BASIC.filter(Boolean).map((k) => ({ ...k, script: 'hiragana', group: 'basic' })),
  ...KATAKANA_BASIC.filter(Boolean).map((k) => ({ ...k, script: 'katakana', group: 'basic' })),
  ...HIRAGANA_DAKUTEN.map((k) => ({ ...k, script: 'hiragana', group: 'dakuten' })),
  ...KATAKANA_DAKUTEN.map((k) => ({ ...k, script: 'katakana', group: 'dakuten' })),
  ...HIRAGANA_YOON.map((k) => ({ ...k, script: 'hiragana', group: 'yoon' })),
  ...KATAKANA_YOON.map((k) => ({ ...k, script: 'katakana', group: 'yoon' })),
];
