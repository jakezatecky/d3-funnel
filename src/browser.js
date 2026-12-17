import * as d3Selection from 'd3-selection';

import D3Funnel from './index.js';

// The browser bundle uses the global `d3` instead of including D3, so this namespace is undefined
// when the page has not loaded D3. Fail clearly here rather than with an obscure error on draw
if (typeof d3Selection?.select !== 'function') {
    throw new Error('d3-funnel needs D3. Load D3 before d3-funnel.');
}

export default D3Funnel;
