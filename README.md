# Currency Converter Plugin for Vencord

A Vencord plugin that automatically detects and converts prices in Discord messages to your preferred currency.

## Features

- 🌍 **Multi-currency support**: Supports 18 major world currencies
- 🔄 **Real-time conversion**: Uses live exchange rates updated hourly
- 🎨 **Customizable display**: Option to show original price alongside converted price
- 🎯 **Smart detection**: Automatically detects various price formats and currency symbols
- ⚡ **Performance optimized**: Efficient DOM scanning with minimal impact
- 🎛️ **Easy configuration**: Simple settings interface in Vencord settings

## Supported Currencies

- USD (US Dollar) - $
- EUR (Euro) - €
- GBP (British Pound) - £
- JPY (Japanese Yen) - ¥
- INR (Indian Rupee) - ₹
- RUB (Russian Ruble) - ₽
- KRW (South Korean Won) - ₩
- CAD (Canadian Dollar) - C$
- AUD (Australian Dollar) - A$
- BRL (Brazilian Real) - R$
- CNY (Chinese Yuan) - ¥
- ILS (Israeli Shekel) - ₪
- TRY (Turkish Lira) - ₺
- UAH (Ukrainian Hryvnia) - ₴
- PLN (Polish Złoty) - zł
- SEK (Swedish Krona) - kr
- NGN (Nigerian Naira) - ₦
- PKR (Pakistani Rupee) - ₨

## Installation

### For Vencord Users

1. **Download the plugin file**: Save `index.ts` to your Vencord plugins source directory:
   - This goes in the Vencord source code under `src/plugins/currencyConverter/`
   - Not in the user settings directory

2. **Install in Vencord source**:
   ```bash
   # Navigate to your Vencord source directory
   cd /path/to/vencord
   
   # Create plugin directory
   mkdir -p src/plugins/currencyConverter
   
   # Copy the plugin file
   cp /path/to/index.ts src/plugins/currencyConverter/index.ts
   
   # Rebuild Vencord
   pnpm build
   ```

3. **Restart Discord** and go to Vencord Settings → Plugins

4. **Enable the plugin** by toggling "Currency Converter"

### Alternative: UserPlugin Installation (Easier)

If you're using Vencord with UserPlugins enabled:

1. **Copy the plugin** to your userplugins directory:
   - Windows: `%APPDATA%/Vencord/settings/userplugins/`
   - macOS: `~/Library/Application Support/Vencord/settings/userplugins/`
   - Linux: `~/.config/Vencord/settings/userplugins/`

2. **Create the file structure**:
   ```bash
   mkdir -p ~/.config/Vencord/settings/userplugins/currencyConverter
   cp index.ts ~/.config/Vencord/settings/userplugins/currencyConverter/
   ```

3. **Restart Discord** and enable in Vencord Settings

### Manual Installation (Advanced)

If you're building Vencord from source:

1. Clone this repository or download the plugin files
2. Place the `index.ts` file in the `src/plugins/currencyConverter` directory of your Vencord source
3. Rebuild Vencord
4. Enable the plugin in settings

## Configuration

The plugin provides several configuration options in Vencord Settings → Plugins → Currency Converter:

### Settings

- **Enable currency conversion**: Toggle the plugin on/off
- **Target currency**: Select which currency to convert prices to
- **Show original price**: Display both converted and original prices (e.g., "$15.99 ($12.99)")
- **Highlight conversions**: Add subtle background highlighting to converted prices

## Usage

Once enabled, the plugin will automatically:

1. **Scan Discord messages** for price patterns
2. **Detect currency symbols** and amounts (e.g., $19.99, €15.50, £12.99)
3. **Convert prices** to your selected target currency
4. **Replace or supplement** the original price with the converted amount

### Examples

Original message:
```
"This game costs $59.99 on Steam!"
```

With EUR conversion:
```
"This game costs €54.32 on Steam!"
```

With original price showing:
```
"This game costs €54.32 ($59.99) on Steam!"
```

## Supported Price Formats

The plugin recognizes various price formats:

- Standard formats: `$19.99`, `€15.50`, `£12.99`
- With currency codes: `USD 19.99`, `19.99 USD`
- Different separators: `1,234.56`, `1.234,56`
- Multiple currencies: `C$25.99` (CAD), `A$30.50` (AUD), `R$45.00` (BRL)
- Suffix currencies: `199 kr`, `99 zł`

## Technical Details

- **Exchange rate provider**: [exchangerate-api.com](https://exchangerate-api.com) (free tier)
- **Update frequency**: Exchange rates refresh every hour
- **Base currency**: USD (all conversions go through USD)
- **Performance**: Uses efficient MutationObserver for real-time scanning
- **Memory usage**: Minimal with intelligent caching

## Troubleshooting

### Plugin not working?

1. **Check if enabled**: Go to Vencord Settings → Plugins and ensure "Currency Converter" is enabled
2. **Restart Discord**: Sometimes a restart is needed after enabling
3. **Check console**: Open Developer Tools (Ctrl+Shift+I) and look for errors in the Console tab
4. **Internet connection**: The plugin requires internet access to fetch exchange rates

### Prices not converting?

1. **Supported format**: Ensure the price is in a supported format (see examples above)
2. **Target currency**: Check if your target currency is different from the detected currency
3. **API status**: The plugin will log errors to console if the exchange rate API is unavailable

### Performance issues?

1. **Disable highlighting**: Turn off "Highlight conversions" in settings
2. **Rate limiting**: The plugin caches exchange rates for 1 hour to avoid excessive API calls

## Development

### Building

If you want to modify the plugin:

1. **TypeScript**: The plugin is written in TypeScript for Vencord
2. **Dependencies**: Uses Vencord's built-in utilities and React components
3. **Testing**: Test in Discord with Developer Mode enabled

### API Rate Limits

The free tier of exchangerate-api.com allows:
- 1,500 requests per month
- This plugin makes 1 request per hour maximum (720 requests/month)
- Plenty of headroom for normal usage

## Contributing

Feel free to submit issues, feature requests, or pull requests to improve the plugin!

### Potential Enhancements

- [ ] Offline mode with stored exchange rates
- [ ] Custom exchange rate providers
- [ ] Historical rate tracking
- [ ] More currency symbols and formats
- [ ] Cryptocurrency support
- [ ] Regional price comparison

## License

This plugin is provided under the same license as Vencord (GPL-3.0-or-later).

## Disclaimer

Exchange rates are provided by a third-party service and may not always be 100% accurate or up-to-date. This plugin is for convenience only and should not be used for financial decisions.