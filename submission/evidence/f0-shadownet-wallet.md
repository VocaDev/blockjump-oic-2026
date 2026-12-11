# F0 (#11): Shadownet wallet funded

- **Network:** Etherlink Shadownet Testnet, chain ID 127823, RPC `https://node.shadownet.etherlink.com`
- **Public address:** `0xde9B246E61F417510BB05A3F2D5c9013645Fd4C8` (new wallet, never used with real funds)
- **Balance:** 5 XTZ from the Etherlink faucet, 11 Dec 2026 ~15:30 CET, last balance update at block 7790300
- **Explorer:** https://shadownet.explorer.etherlink.com/address/0xde9B246E61F417510BB05A3F2D5c9013645Fd4C8
- **Proof:** `f0-shadownet-wallet-5xtz.jpg` (explorer screenshot)
- **Private key:** only on the filming laptop, in the gitignored `.env`, handed to Arianit offline. Never in the repo or chat.
- **For Arianit (A9 / `docker-compose.shadownet.yml`):** this is the Registry signer for the Shadownet run. `.env` needs `DCAP__PrivateKey` (the key), `DCAP__BlockchainUrl=https://node.shadownet.etherlink.com`, `DCAP__BlockchainId=127823`. The faucet gives coins once per 24 h; check the balance before the seed (#28).
