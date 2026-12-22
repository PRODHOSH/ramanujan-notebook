// The script. `y` is the true year, used for the ruler. `side` places the words.
export const BEATS = {
  hero: { side: 'left hero' }, // words live in index.html
  open: { y: 1887.97, side: 'left', when: ['22 December 1887', 'Erode', 'ஈரோடு'], h: 'No degree. Almost no paper.', p: 'He left behind three notebooks holding thousands of results, nearly all without proof. Mathematicians needed most of a century to finish checking them.' },
  street: { y: 1889.9, side: 'lowright', when: ['1889', 'Kumbakonam', 'கும்பகோணம்'], h: 'A clerk’s son on the temple street', p: 'His father kept accounts for a cloth merchant. His mother sang at the temple. Smallpox came through when he was two, and he lived.' },
  slate: { y: 1898, side: 'low', when: ['1898', 'Town High School'], h: 'He did his thinking in chalk', p: 'Paper cost money. So he worked on a slate, rubbed it out with his elbow, and copied down only the answer. The proofs went with the dust.' },
  square: { y: 1900, side: 'left', when: ['Your turn'], h: 'Your birthday, made magic', p: 'His notebooks open with magic squares. This one begins with the day he was born, 22.12.18.87. Try yours.',
    extra: `<form class="form on" id="dob" novalidate><div class="dob"><label>Day<input name="d" type="number" min="1" max="31" value="22" required></label><label>Month<input name="m" type="number" min="1" max="12" value="12" required></label><label>Year<input class="y" name="y" type="number" min="1000" max="9999" value="1887" required></label></div><p class="soft">Rows, columns and both diagonals: <output id="sum">139</output></p></form>` },
  carr: { y: 1903, side: 'left', when: ['1903', 'Age fifteen'], h: '6,165 results, hardly a proof', p: 'A borrowed crammer, Carr’s <i>Synopsis</i>, listed theorem after theorem with little explanation. He took each line as a dare and set out to prove it himself.', soft: 'Every slip in the air is one of them. There are exactly 6,165.' },
  euler: { y: 1904, side: 'left', when: ['1904', 'Age sixteen'], h: 'Euler’s constant, by hand', p: 'He worked it out to fifteen decimal places. Then he found the Bernoulli numbers on his own, with no idea that anyone had been there before him.' },
  exam: { y: 1907, side: 'left', when: ['1904 – 1907'], h: 'He failed college twice', p: 'He dropped every subject that was not mathematics. The scholarship went. He ran away to Vizagapatnam. In Madras he tried again, passed mathematics, and failed all the rest.' },
  radical: { y: 1911, side: 'right', when: ['1911', 'First problems in print'], h: 'A question nobody answered', p: 'He sent this to the <i>Journal of the Indian Mathematical Society</i>. Months passed with no solution, so he gave the answer himself.',
    extra: `<div class="form on"><label for="depth">Roots inside roots <output id="depthOut">3</output></label><input id="depth" type="range" min="1" max="24" value="3"></div>` },
  port: { y: 1912.17, side: 'low', when: ['1 March 1912', 'Madras Port Trust', 'சென்னை'], h: 'A clerk on £20 a year', p: 'By day, ledgers. In every hour left over, mathematics, often on used wrapping paper.' },
  rao: { y: 1912.4, side: 'low', quote: '“Shining eyes … a frayed notebook under his arm.”', p: 'R. Ramachandra Rao, who could not tell whether he was hearing sense or nonsense, and paid him anyway' },
  letter: { y: 1913.04, side: 'right', when: ['16 January 1913'], h: '“I beg to introduce myself”', p: 'Two Cambridge professors had already let his letters go. This one was for G. H. Hardy.' },
  theorems: { y: 1913.06, side: 'right', when: ['Enclosed'], h: 'About 120 theorems, no proofs', p: 'Some were known. Some were wrong. And some, like these continued fractions, were like nothing Hardy had ever seen.' },
  hardy: { y: 1913.1, side: 'right', quote: '“They must be true because, if they were not true, no one would have had the imagination to invent them.”', p: 'G. H. Hardy, on the evening he and Littlewood read the letter' },
  noticed: { y: 1913.11, side: 'mid', html: `<h1>The world noticed</h1>` },
  ship: { y: 1914.21, side: 'low', when: ['17 March 1914', 'S.S. Nevasa'], h: 'Across the black water', p: 'Crossing the sea could cost a Brahmin his caste. The family story is that the goddess Namagiri came to his mother in a dream and told her to let him go.' },
  trinity: { y: 1914.9, side: 'lowright', when: ['1914 – 1918', 'Cambridge'], h: 'War, cold, and an avalanche of ideas', p: 'He cooked alone, a strict vegetarian in a rationed country, and fell ill the first winter. He also took a research degree in 1916 and was elected a Fellow of the Royal Society in 1918.' },
  parts: { y: 1918, side: 'right', when: ['1918', 'With Hardy'], h: 'How many ways can you break a number?', p: 'Five breaks seven ways. The count soon explodes. Together they found a formula that tracks it.',
    extra: `<div class="form on"><label for="n">Break the number <output id="nOut">5</output></label><input id="n" type="range" min="1" max="200" value="5"><p class="figure"><output id="pOut">7</output></p><p class="soft" id="pNote">Every arrangement is on the page, in beads.</p></div>` },
  taxi: { y: 1918.6, side: 'right down', when: ['Putney', 'Taxi no. 1729'], h: '“Rather a dull number,” said Hardy', p: '“No, it is a very interesting number,” said Ramanujan, from his sickbed.' },
  taxi2: { y: 1918.7, side: 'right down', h: 'Smallest sum of two cubes, two ways', p: 'Count them if you like. 1,729 cubes made one stack of twelve and a single left over. The same cubes make a nine and a ten.' },
  room: { y: 1919.2, side: 'lowright', when: ['March 1919', 'Madras'], h: 'He came home famous, and dying', p: 'He kept working in bed. His last letter to Hardy, in January 1920, describes mock theta functions. It took until 2002 to explain what they really are.' },
  death: { y: 1920.32, side: 'right', when: ['26 April 1920'], h: 'He was thirty-two', p: '' },
  lost: { y: 1920.6, side: 'right', when: ['1976', 'Wren Library, Cambridge'], h: 'Then someone opened a box', p: 'George Andrews found more than a hundred loose pages from that last year, some six hundred formulas. It is called the lost notebook, and it is still being worked on.' },
  end: { y: 1920.9, side: 'mid', html: '' },
};
export const CHAPTERS = [
  ['open', '1887', 'Erode'], ['slate', '1898', 'The slate'], ['carr', '1903', 'Carr’s Synopsis'], ['exam', '1907', 'Failure'], ['radical', '1911', 'First problems'],
  ['letter', '1913', 'The letter'], ['trinity', '1916', 'Cambridge'], ['death', '1920', 'The last year'],
];
