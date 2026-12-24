# Global Lanes
Experimental MRDHQ global trade explorer, available under /test/global-lanes/.
No API keys, external JS, fonts, tile services, or package installation are required.

## Architecture
- index.html: semantic application shell and methodology dialog
- style.css: responsive dark data-terminal design
- app.js: UI state, comparative table, illustrative duty calculation, orthographic and flat canvas maps
- data.js: dated trade data, product examples and separately documented duty provisions
- geography.js: bundled, rounded country polygons from world.geo.json / Natural Earth (public domain geography)

## Map interaction
- Drag to pan or rotate, pinch with two fingers, double-click or scroll to zoom (cursor anchored on the flat map), and use the percentage slider or large plus/minus buttons. Zoom is 65–600%.
- Fit all resets to the U.S.-centered flat world map; Fit lane frames both endpoints. Expand map provides a full-screen-style view; Escape closes it. Arrow keys, +/− and Home also work when the map has keyboard focus.
- Country labels and route strokes are independently selectable; the selected lane remains linked to the tariff breakdown.

## Data boundaries
Scope: a fixed United States hub, five curated industry lenses (automotive, semiconductors, apparel, steel & metals and consumer electronics) with industry-specific partners and comparison markets. Tariff mode displays 28 curated product examples across 12 partner economies; the selected arrow illustrates goods entering the United States. Trade flows mode separately displays the five largest US goods trading partners by January–October 2026 total goods trade. October 2026 Census data are aggregate goods flows, not sector-level or actual shipping routes. Selected product examples use ordinary HTS base rates and curated additional provisions; an unverified provision is never treated as zero. The displayed rate is a scoped illustration, not a full import duty calculation. Sources and assumptions are visible in the interface.

## Suggested next iterations
1. Ingest Census commodity-by-country values (monthly imports/exports, calculated duty and customs value) with period and revision metadata. Compute historical observed effective duty separately from statutory tariff rates.
2. Maintain a versioned HTS/Chapter 99 rules dataset, including effective dates, exclusions, qualifying preferences and conditional duties. A rules engine should evaluate customs origin, classification, program eligibility and measure stacking; preserve a source link and status per rule.
3. Add comparable industry product codes, country-to-country exports/foreign duties, time scrubber and policy-change history.
4. Add actual ports, shipping mode, logistics costs, and supply-chain stages only when supported by appropriate data. Conceptual arcs must stay distinct from measured routes.
5. Add classroom challenge mode, teacher presentation mode and a side-by-side origin comparison if requested.

## Classroom activity
Students follow an import, convert a percent to a decimal and choose how much of the tariff to add to the selling price. The simulation assumes an initial markup of 20% on order value, a full sale and no other costs. Rates are illustrative. Open the rules below the calculator for the assumptions and sources.
