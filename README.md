# ZAO Hats

Make, edit and give ZAO hats (tree 226, Optimism) from your own wallet, now that the Hats Protocol site can no longer save changes.

- One static page, no build, no server, no keys. It reads the Hats contract (`0x3bc1A0Ad72417f2d411118085256fC53CBdDd137`) over a public Optimism RPC and sends every change through the wallet in your browser.
- Each change is simulated first, so a call your wallet is not allowed to make stops before you sign.
- Hat names live on IPFS; they load through the Pinata public gateway, with a second gateway as backup, and are remembered in your browser.

What it does today: show the whole tree with names and images, check if an address wears a hat, give a hat to one person or a pasted list (one transaction), make a hat under any hat you admin, rename, change the image, change max wearers.

Free claiming: on any hat, an admin sets up a claims contract from Hats' own MultiClaimsHatter (factory 0x0a3f85fa597B6a967271286aA0724811acDF5CD9, implementation 0xBf931B514DECA60Fd386dEC2DCBd42650c7417d9) and gives it the parent hat, two signatures. The page then shows a claim link (`?claim=<hat id>&hatter=<claims contract>`) where anyone claims from their own wallet.

Also: set up a project in one signature (a Manager hat plus a member hat).

Next: pin new names to IPFS so the Hats site shows them too.
