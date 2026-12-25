(() => {
  const $ = s => document.querySelector(s);
  const fmt = n => Number.isInteger(n) ? n.toString() : (+n.toPrecision(12)).toString();

  // Calculator
  const op = $('#op'), nums = $('#nums'), out = $('#calcOut');
  op.onchange = () => {
    const multi = op.value === 'add' || op.value === 'mul';
    $('#numsLabel').textContent = multi ? 'Numbers, separated by commas or spaces' : 'Two numbers: first, then second';
    nums.placeholder = multi ? 'e.g. 12, 7.5, 3' : 'e.g. 20, 6';
  };
  const calc = () => {
    const v = nums.value.split(/[\s,]+/).filter(Boolean).map(Number);
    out.className = 'result';
    if (!v.length || v.some(Number.isNaN)) { out.textContent = 'Enter numbers only.'; out.classList.add('bad'); return; }
    let r, label;
    switch (op.value) {
      case 'add': r = v.reduce((a, b) => a + b, 0); label = 'Sum'; break;
      case 'mul': r = v.reduce((a, b) => a * b, 1); label = 'Product'; break;
      default:
        if (v.length !== 2) { out.textContent = 'This operation takes exactly two numbers.'; out.classList.add('bad'); return; }
        if ((op.value === 'div' || op.value === 'mod') && v[1] === 0) { out.textContent = "You can't divide by zero."; out.classList.add('bad'); return; }
        if (op.value === 'sub') { r = v[0] - v[1]; label = 'Difference'; }
        if (op.value === 'div') { r = v[0] / v[1]; label = 'Quotient'; }
        if (op.value === 'mod') { r = v[0] % v[1]; label = 'Remainder'; }
    }
    out.textContent = `${label}: ${fmt(r)}`;
  };
  $('#calc').onclick = calc; nums.onkeydown = e => e.key === 'Enter' && calc();

  // Number guessing
  let secret, turns, done;
  const gOut = $('#guessOut'), gIn = $('#guess');
  const range = () => +document.querySelector('input[name=lv]:checked').value;
  function newGame() { secret = Math.floor(Math.random() * range()); turns = 0; done = false; gIn.max = range() - 1; gIn.value = ''; gOut.className = 'result'; gOut.textContent = `Guess a number from 0 to ${range() - 1}.`; }
  document.querySelectorAll('input[name=lv]').forEach(r => r.onchange = newGame);
  $('#newGame').onclick = newGame;
  const guess = () => {
    if (done) return newGame();
    const g = Number(gIn.value);
    if (gIn.value === '' || !Number.isInteger(g) || g < 0 || g >= range()) { gOut.className = 'result bad'; gOut.textContent = `Enter a whole number from 0 to ${range() - 1}.`; return; }
    turns++;
    if (g === secret) { done = true; gOut.className = 'result good'; gOut.textContent = `Correct! ${secret} in ${turns} ${turns === 1 ? 'turn' : 'turns'}. Press Guess to play again.`; }
    else { gOut.className = 'result'; gOut.textContent = `${g} is too ${g > secret ? 'high' : 'low'}. Turns so far: ${turns}.`; gIn.select(); }
  };
  $('#guessBtn').onclick = guess; gIn.onkeydown = e => e.key === 'Enter' && guess();
  newGame();

  // Tic-tac-toe
  const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const board = $('#board'), tOut = $('#tttOut');
  let cells, turn, over, score = { X: 0, O: 0, D: 0 };
  function reset() {
    cells = Array(9).fill(''); turn = 'X'; over = false; tOut.textContent = 'X to move';
    board.innerHTML = '';
    cells.forEach((_, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', `Square ${i + 1}`); b.onclick = () => play(i); board.appendChild(b); });
  }
  function play(i) {
    if (over || cells[i]) return;
    cells[i] = turn; const b = board.children[i]; b.textContent = turn; b.classList.add(turn.toLowerCase());
    const line = LINES.find(l => l.every(j => cells[j] === turn));
    if (line) { over = true; line.forEach(j => board.children[j].classList.add('win')); tOut.textContent = `${turn} wins!`; score[turn]++; }
    else if (cells.every(Boolean)) { over = true; tOut.textContent = "It's a draw."; score.D++; }
    else { turn = turn === 'X' ? 'O' : 'X'; tOut.textContent = `${turn} to move`; }
    $('#score').textContent = `X ${score.X} · O ${score.O} · Draws ${score.D}`;
  }
  $('#tttReset').onclick = reset; reset();
})();
