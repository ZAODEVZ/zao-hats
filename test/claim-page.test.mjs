// Claim page checks. Run with: node --test test/
// Nothing here is real: the wallet, the chain answers and the page elements are all made up in this file.
// No package is installed, no network is used, nothing is signed and nothing is sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const source = html.slice(html.indexOf('<script type="module">') + 22, html.lastIndexOf('</script>'))
  .replace(/^import \{([^}]+)\} from '[^']+';$/gm, 'const {$1} = globalThis.__viem;');

const WALLET = '0x1111111111111111111111111111111111111111'; // made up
const HATTER = '0x2222222222222222222222222222222222222222'; // made up
const HAT = '0x000000e200010000000000000000000000000000000000000000000000000000';
const HASH = '0x' + 'ab'.repeat(32); // made up
const settle = async () => { for (let i = 0; i < 30; i++) await new Promise((r) => setImmediate(r)); };

function makeDom() {
  const byId = new Map();
  const el = (id = '') => ({ id, hidden: false, disabled: false, textContent: '', innerHTML: '', className: '', onclick: null, children: [], prepend(c) { this.children.unshift(c); }, appendChild(c) { this.children.push(c); } });
  const header = ['connect', 'who'];
  for (const id of [...header, 'tree', 'detail', 'txCard', 'tx', 'log']) byId.set(id, el(id));
  const main = {
    set innerHTML(markup) {
      for (const id of [...byId.keys()]) if (!header.includes(id)) byId.delete(id);
      for (const [, attrs, text] of markup.matchAll(/<\w+\b([^>]*)>([^<]*)/g)) {
        const id = /\bid="([^"]+)"/.exec(attrs)?.[1];
        if (!id) continue;
        const e = el(id); e.hidden = /(^|\s)hidden(\s|$)/.test(attrs.replace(/"[^"]*"/g, '')); e.textContent = text.trim();
        byId.set(id, e);
      }
    },
  };
  return {
    get: (id) => byId.get(id) || null,
    logText: () => (byId.get('log')?.children || []).map((c) => c.textContent).join('\n'),
    document: { getElementById: (id) => byId.get(id) || null, createElement: () => el(), querySelector: () => main, querySelectorAll: () => [] },
  };
}

let run = 0;
// chain: what the made-up chain answers. Each entry can be swapped mid-test.
async function openPage(chain = {}) {
  const c = {
    viewHat: async () => ['Test Hat', 10, 1, '0x3333333333333333333333333333333333333333', '0x4444444444444444444444444444444444444444', '', 0, true, true],
    estimateTotalFee: async () => 10n ** 12n,
    getGasPrice: async () => 10n ** 6n,
    estimateL1Fee: async () => 10n ** 9n,
    getBalance: async () => 10n ** 16n,
    waitForTransactionReceipt: async () => ({ status: 'success' }),
    getTransactionReceipt: async () => ({ status: 'success' }),
    ...chain,
  };
  const writes = [];
  const pub = {
    readContract: async ({ functionName }) => {
      if (functionName === 'viewHat') return c.viewHat();
      if (functionName === 'isWearerOfHat') return false;
      if (functionName === 'accountCanClaim') return true;
      if (functionName === 'getWearerStatus') return [true, true];
      if (functionName === 'latestRoundData') return [0n, 300000000000n, 0n, 0n, 0n];
      throw new Error('unexpected read ' + functionName);
    },
    getCode: async () => '0x60',
    simulateContract: async () => ({}),
    estimateTotalFee: (...a) => c.estimateTotalFee(...a),
    getGasPrice: (...a) => c.getGasPrice(...a),
    estimateL1Fee: (...a) => c.estimateL1Fee(...a),
    getBalance: (...a) => c.getBalance(...a),
    waitForTransactionReceipt: (...a) => c.waitForTransactionReceipt(...a),
    getTransactionReceipt: (...a) => c.getTransactionReceipt(...a),
  };
  const wallet = {
    requestAddresses: async () => [WALLET],
    switchChain: async () => {},
    getChainId: async () => 10,
    writeContract: async (call) => { writes.push(call); return HASH; },
  };
  const handlers = {};
  const dom = makeDom();
  globalThis.document = dom.document;
  globalThis.window = { ethereum: { on: (name, fn) => { handlers[name] = fn; } } };
  globalThis.location = { search: `?claim=${HAT}&hatter=${HATTER}`, origin: 'https://example.test', pathname: '/' };
  const formatEther = (wei) => { const s = wei.toString().padStart(19, '0'); return (s.slice(0, -18) + '.' + s.slice(-18)).replace(/\.?0+$/, ''); };
  globalThis.__viem = {
    createPublicClient: () => ({ extend: () => pub }), createWalletClient: () => wallet, custom: () => ({}), http: () => ({}),
    parseAbi: (x) => x, isAddress: (s) => /^0x[0-9a-fA-F]{40}$/.test(s), getAddress: (s) => s,
    encodeAbiParameters: () => '0x', encodePacked: () => '0x', encodeFunctionData: () => '0x', formatEther,
    optimism: { id: 10 }, publicActionsL2: () => ({}),
  };
  await import('data:text/javascript;base64,' + Buffer.from(source + `\n// run ${++run}`).toString('base64'));
  await settle();
  const click = async (id) => { await dom.get(id).onclick(); await settle(); };
  return {
    dom, chain: c, writes, click,
    connect: () => click('connect'),
    disconnect: async () => { handlers.accountsChanged([]); await settle(); },
    status: () => dom.get('claimStatus')?.innerHTML ?? null,
  };
}

test('a claim the chain confirms is logged as Done', async () => {
  const p = await openPage();
  await p.connect();
  assert.match(p.status(), /Ready/);
  await p.click('claimNow');
  assert.equal(p.writes.length, 1);
  assert.match(p.dom.logText(), /\bDone\b/);
});

test('fee could not be read: the page does not say Ready, and Check again is there', async () => {
  const down = async () => { throw new Error('read failed'); };
  const p = await openPage({ estimateTotalFee: down, getGasPrice: down });
  await p.connect();
  assert.doesNotMatch(p.status(), /Ready/);
  assert.match(p.status(), /gas fee/i);
  assert.equal(p.dom.get('claimNow').disabled, true);
  assert.equal(p.dom.get('recheck').hidden, false);
  // the fee can be read again: Check again gets the wallet to Ready
  p.chain.estimateTotalFee = async () => 10n ** 12n;
  await p.click('recheck');
  assert.match(p.status(), /Ready/);
  assert.equal(p.dom.get('claimNow').disabled, false);
});

test('first load fails: the page shows Try again, and it works', async () => {
  let calls = 0;
  const p = await openPage({ viewHat: async () => { if (++calls === 1) throw new Error('read failed'); return ['Test Hat', 10, 1, '0x3333333333333333333333333333333333333333', '0x4444444444444444444444444444444444444444', '', 0, true, true]; } });
  assert.equal(p.dom.get('claimNow'), null);
  assert.ok(p.dom.get('retryLoad'), 'a Try again button is on the page');
  await p.click('retryLoad');
  assert.ok(p.dom.get('claimNow'), 'the claim card loaded on the second try');
});

test('wallet disconnects: the old status line goes away', async () => {
  const p = await openPage();
  await p.connect();
  assert.match(p.status(), /Ready/);
  await p.disconnect();
  assert.equal(p.status(), '');
  assert.equal(p.dom.get('claimNow').textContent, 'Connect wallet');
});

test('a claim that failed on the chain is not logged as Done', async () => {
  const p = await openPage({ waitForTransactionReceipt: async () => ({ status: 'reverted' }) });
  await p.connect();
  await p.click('claimNow');
  assert.equal(p.writes.length, 1);
  assert.doesNotMatch(p.dom.logText(), /\bDone\b/);
  assert.match(p.dom.logText(), /failed on the chain/i);
});

for (const [what, answer] of [
  ['the receipt read fails', async () => { throw new Error('read failed'); }],
  ['the receipt has no result in it', async () => ({})],
  ['there is no receipt', async () => null],
]) {
  test(`${what}: not known yet, with Look again, never Done`, async () => {
    const p = await openPage({ waitForTransactionReceipt: answer, getTransactionReceipt: answer });
    await p.connect();
    await p.click('claimNow');
    assert.equal(p.writes.length, 1);
    assert.doesNotMatch(p.dom.logText(), /\bDone\b/);
    assert.match(p.status(), /not known yet/i);
    assert.equal(p.dom.get('recheck').hidden, false);
    assert.equal(p.dom.get('recheck').textContent, 'Look again');
    assert.equal(p.dom.get('claimNow').disabled, true, 'no second claim while the first is not known');
    // looking again while the chain still has no answer changes nothing
    await p.click('recheck');
    assert.doesNotMatch(p.dom.logText(), /\bDone\b/);
    assert.match(p.status(), /not known yet/i);
    assert.equal(p.dom.get('claimNow').disabled, true);
    // the chain now says it succeeded: only now is it Done
    p.chain.getTransactionReceipt = async () => ({ status: 'success' });
    await p.click('recheck');
    assert.match(p.dom.logText(), /\bDone\b/);
    assert.equal(p.writes.length, 1, 'still only one claim was ever sent');
  });
}

test('not known yet, then the chain says it failed: logged as failed, never Done', async () => {
  const down = async () => { throw new Error('read failed'); };
  const p = await openPage({ waitForTransactionReceipt: down, getTransactionReceipt: down });
  await p.connect();
  await p.click('claimNow');
  p.chain.getTransactionReceipt = async () => ({ status: 'reverted' });
  await p.click('recheck');
  assert.doesNotMatch(p.dom.logText(), /\bDone\b/);
  assert.match(p.dom.logText(), /failed on the chain/i);
});
