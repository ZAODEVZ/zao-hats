# ZAO Hats

Make, edit and give ZAO hats (tree 226, Optimism) from your own wallet, now that the Hats Protocol site can no longer save changes.

- One static page, no build, no server, no keys. It reads the Hats contract (`0x3bc1A0Ad72417f2d411118085256fC53CBdDd137`) over a public Optimism RPC and sends every change through the wallet in your browser.
- Each change is simulated first, so a call your wallet is not allowed to make stops before you sign.
- Hat names live on IPFS; they load through the Pinata public gateway, with a second gateway as backup, and are remembered in your browser.

What it does today: show the whole tree with names and images, check if an address wears a hat, give a hat (mint), make a hat under any hat you admin, rename, change the image, change max wearers.

Next: make a hat claimable (claims module), batch-create, pin new names to IPFS.
