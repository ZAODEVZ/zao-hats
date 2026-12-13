# ZAO Hats

Make, edit and give ZAO hats (tree 226, Optimism) from your own wallet, now that the Hats Protocol site can no longer save changes.

- One static page, no build, no server, no keys. It reads the Hats contract (`0x3bc1A0Ad72417f2d411118085256fC53CBdDd137`) over a public Optimism RPC and sends every change through the wallet in your browser.
- Each change is simulated first, so a call your wallet is not allowed to make stops before you sign.
- Hat names live on IPFS; they load through the Pinata public gateway, with a second gateway as backup, and are remembered in your browser.

What it does today: show the whole tree with names and images, check if an address wears a hat, give a hat (mint), make a hat under any hat you admin, rename, change the image, change max wearers.

Free claiming: on any hat, an admin sets up a claims contract from Hats' own MultiClaimsHatter (factory 0x0a3f85fa597B6a967271286aA0724811acDF5CD9, implementation 0xBf931B514DECA60Fd386dEC2DCBd42650c7417d9) and gives it the parent hat, two signatures. The page then shows a claim link (`?claim=<hat id>&hatter=<claims contract>`) where anyone claims from their own wallet.

Also: set up a project in one signature (a Manager hat plus a member hat).

Admin tools (ORD-2300):
- Give a hat to up to 100 wallets in one transaction (`batchMintHats`): paste one address per line. Repeats are dropped, and it must fit the seats left.
- Turn claiming off as well as on. See a hat's eligibility and toggle addresses, change the toggle (admins, on editable hats), and turn a hat on or off (only from its toggle address, as the contract requires).
- The activity log stays in this browser across reloads (the last 500 lines). Download it, or the whole tree, as CSV.
- Claim links work only for a hat in tree 226 whose `hatter` is the claims contract Hats' factory makes for that hat's parent. Any other link gets "This claim link does not work".
- Reads fall back to a second public Optimism RPC. A read that fails shows "Could not check" with a Check again button, never a "no".
- `vercel.json` sets a Content-Security-Policy: scripts load only from this site and esm.sh (viem at one exact version), and the page connects only to the two RPCs, esm.sh and the two IPFS gateways.

Not built (each needs Zaal's call): a wearer list (fix 4: pick the data source), revoking a wearer (fix 6), pinning to IPFS (fix 11: needs a key), allowlists (fix 12), and a test setup (fix 13). History from on-chain events also needs an indexer (the same source as fix 4), so the history kept today is this browser's own activity log.

Next: pin new names to IPFS so the Hats site shows them too.
