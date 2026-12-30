# Warehouse & Supply Photos

Drop your real godown, cold drink stock, Red Bull tray, and Trimurti bag photos in this folder (`/assets/warehouse/`), using these exact filenames:

| Filename | Card Title | Recommended Size |
|---|---|---|
| `godown-exterior.jpg` | Ready Stock | 800×600 (4:3), <350 KB |
| `coca-cola-stock.jpg` | Direct Wholesale Supply | 800×600 (4:3), <350 KB |
| `red-bull-trays.jpg` | Local Delivery Support | 800×600 (4:3), <350 KB |
| `trimurti-bags.jpg` | Genuine Brand Billing | 800×600 (4:3), <350 KB |

### Enable the photos
Open `data/products.js`, scroll to `window.TANYA_WAREHOUSE`, and replace `photoSrc: ""` with the matching path on each card:

```js
photoSrc: "assets/warehouse/godown-exterior.jpg",
```

Leaving `photoSrc: ""` displays finished wholesale capability cards (Ready Stock, Direct Wholesale Supply, Local Delivery Support, Genuine Brand Billing) with zero broken images until you add real godown photos.
