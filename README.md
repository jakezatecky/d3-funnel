# d3-funnel

[![npm](https://img.shields.io/npm/v/d3-funnel.svg?style=flat-square)](https://www.npmjs.com/package/d3-funnel)
[![Build Status](https://img.shields.io/github/actions/workflow/status/jakezatecky/d3-funnel/main.yml?branch=master&style=flat-square)](https://github.com/jakezatecky/d3-funnel/actions/workflows/main.yml)
[![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square)](https://raw.githubusercontent.com/jakezatecky/d3-funnel/master/LICENSE.txt)

**d3-funnel** is an open-source JavaScript library for rendering funnel charts using [D3.js][d3].

d3-funnel is focused on providing practical and visually appealing funnels through a variety of customization options.
Check out the [examples page][examples] to get a showcasing of the several possible options.

# Installation

Install this library via npm, yarn, pnpm, or your preferred package manager:

```
npm install d3-funnel --save
```

You can then load this library into your app using `import`:

``` javascript
import D3Funnel from 'd3-funnel';
```

# Usage

To use this library, you must create a container element and instantiate a new funnel chart.
By default, the chart will assume the width and height of the parent container:

``` html
<div id="funnel"></div>

<script>
    const data = [
        { label: 'Inquiries', value: 5000 },
        { label: 'Applicants', value: 2500 },
        { label: 'Admits', value: 500 },
        { label: 'Deposits', value: 200 },
    ];
    const options = {
        block: {
            proportionalLength: true,
            minLength: 15,
        },
        accessibility: {
            chartName: 'Admissions funnel',
        },
    };

    const chart = new D3Funnel('#funnel');
    chart.draw(data, options);
</script>
```

## Using a CDN

Without a bundler, load D3 and then the browser bundle, which provides the global `D3Funnel` class used above:

``` html
<script src="https://cdn.jsdelivr.net/npm/d3@7"></script>
<script src="https://cdn.jsdelivr.net/npm/d3-funnel@3"></script>
```

## Options

Some options refer to the funnel's main axis, the direction the funnel flows from its first block to its last.
A block's _length_ is its size along the main axis, and its _breadth_ is its size across it.

| Option                            | Description                                                              | Type     | Default               |
| --------------------------------- | ------------------------------------------------------------------------ | -------- | --------------------- |
| `chart.width`                     | The width of the chart in pixels or a percentage.                        | mixed    | Container's width     |
| `chart.height`                    | The height of the chart in pixels or a percentage.                       | mixed    | Container's height    |
| `chart.direction`                 | Which way the funnel flows: `'down'`, `'right'`, `'up'`, or `'left'`.    | string   | `'down'`              |
| `chart.neckRatio`                 | The breadth of the narrow end as a fraction of the funnel's breadth.     | number   | `1 / 3`               |
| `chart.pinchedBlocks`             | How many blocks at the neck keep its breadth.                            | number   | `0`                   |
| `chart.animation.duration`        | The duration of each block's load animation in milliseconds.             | number   | `0` (disabled)        |
| `chart.curve.enabled`             | Whether the funnel is curved.                                            | bool     | `false`               |
| `chart.curve.depth`               | The pixel curve depth of a full-breadth edge; narrower edges curve less. | number   | `5`                   |
| `chart.curve.shade`               | The shade adjustment of a curved funnel's full oval, from `-1` to `1`.   | number   | `-0.4`                |
| `chart.totalValue`                | Override the total value used in ratio calculations.                     | number   | `null`                |
| `block.proportionalLength`        | Whether the block lengths are proportional to their value.               | bool     | `false`               |
| `block.proportionalBreadth`       | Whether the block breadths narrow in proportion to their value decrease. | bool     | `false`               |
| `block.barOverlay.enabled`        | Whether the blocks have bar chart overlays proportional to its weight.   | bool     | `false`               |
| `block.barOverlay.shade`          | The shade adjustment of the block behind its overlay, from `-1` to `1`.  | number   | `0.3`                 |
| `block.fill.colors`               | Hex block colors as a repeating array or function of index. See below.   | mixed    | See below             |
| `block.fill.type`                 | Either `'solid'` or `'gradient'`.                                        | string   | `'solid'`             |
| `block.fill.gradientShade`        | The shade adjustment of the edges of gradient fills, from `-1` to `1`.   | number   | `-0.2`                |
| `block.minLength`                 | The minimum pixel length of a block.                                     | number   | `0`                   |
| `block.gap`                       | The pixel space between blocks. The funnel's outline is preserved.       | number   | `0`                   |
| `block.highlight.enabled`         | Whether the blocks are highlighted on hover.                             | bool     | `false`               |
| `block.highlight.shade`           | The shade adjustment of a highlighted block, from `-1` to `1`.           | number   | `0.2`                 |
| `label.fontFamily`                | Any valid font family for the labels.                                    | string   | `null`                |
| `label.fontSize`                  | Any valid font size for the labels.                                      | string   | `'14px'`              |
| `label.lineHeight`                | The height of each line of a label, as a multiple of its font size.      | number   | `1.4`                 |
| `label.inside.enabled`            | Whether to display labels within the blocks.                             | bool     | `true`                |
| `label.inside.color`              | Any valid hex color for the inside labels.                               | string   | `'#1a1a1a'`           |
| `label.inside.format`             | Either `function(label, value)` or a format string. See below.           | mixed    | `'{l}: {f}'`          |
| `label.inside.verticalAlign`      | Where to place labels within their blocks: `top`, `middle`, or `bottom`. | string   | `'middle'`            |
| `label.inside.overflow`           | Either `'visible'` or `'ellipsis'` to truncate labels wider than blocks. | string   | `'visible'`           |
| `label.inside.padding`            | The pixel padding between a label and the edges of its block.            | number   | `5`                   |
| `label.outside.enabled`           | Whether to display labels outside the funnel. See below.                 | bool     | `false`               |
| `label.outside.color`             | Any valid color for the outside labels. `null` matches the page's text.  | string   | `null`                |
| `label.outside.format`            | Either `function(label, value)` or a format string. See below.           | mixed    | `'{l}: {f}'`          |
| `label.outside.gap`               | The pixel space between the funnel and its outside labels.               | number   | `20`                  |
| `label.outside.padding`           | The pixel space between an outside label and the end of its connector.   | number   | `5`                   |
| `label.outside.spacing`           | The minimum pixel space between neighboring outside labels. See below.   | number   | `null`                |
| `label.outside.size`              | The room for outside labels, in pixels or a percentage. See below.       | mixed    | `null`                |
| `label.outside.connector.enabled` | Whether to join each outside label to its block with a line.             | bool     | `true`                |
| `label.outside.connector.color`   | Any valid color for the connectors. `null` matches the label's color.    | string   | `null`                |
| `label.outside.connector.width`   | The pixel width of the connectors.                                       | number   | `1`                   |
| `tooltip.enabled`                 | Whether tooltips should be enabled on hover.                             | bool     | `false`               |
| `tooltip.format`                  | Either `function(label, value)` or a format string. See below.           | mixed    | `'{l}: {f}'`          |
| `tooltip.offset`                  | The pixel distance between the tooltip and the mouse.                    | number   | `5`                   |
| `tooltip.style`                   | CSS properties for the tooltip, keyed by CSS name. See below.            | object   | See below             |
| `accessibility.chartName`         | The name screen readers announce for the chart. Strongly recommended.    | string   | `null`                |
| `accessibility.blockFormat`       | Either `function(label, value)` or a format string. See below.           | mixed    | `'{l}: {f}'`          |
| `events.click.block`              | Callback `function(event, data)` for when a block is clicked.            | function | `null`                |
| `events.mouseover.block`          | Callback `function(event, data)` for when the mouse enters a block.      | function | `null`                |
| `events.mouseout.block`           | Callback `function(event, data)` for when the mouse leaves a block.      | function | `null`                |

### Directions

Funnels flow down by default.
Set `chart.direction` to `'right'`, `'up'`, or `'left'` to draw them in another direction:

``` javascript
chart.draw(data, {
    chart: {
        direction: 'right',
    },
});
```

The first block is always at the funnel's wide end, so a funnel that flows `'up'` is a pyramid with the first block at its base.
To put the first block at the narrow tip instead, reverse the data.

The `chart.width` and `chart.height` options always describe the chart on screen, so a horizontal funnel usually suits a container that is wider than it is tall.
The blocks of a horizontal funnel are often shorter than their labels, so consider setting `label.inside.overflow` to `'ellipsis'`.

### Block Colors

The option `block.fill.colors` takes either an array of colors, which repeats loop back to the start when there are more blocks than colors, or a function that returns a color for a given block index, such as a D3 ordinal scale. The default colors originate form D3's `schemeCategory10`, with some colors lightened just enough to give the default labels a contrast ratio of at least 4.5:1, which [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/#contrast-minimum) requires:

``` javascript
['#3a89c7', '#ff7f0e', '#2ca02c', '#f0433a', '#9e70c7', '#b0766a', '#e377c2', '#848484', '#bcbd22', '#17becf']
```

The lighter background behind a `block.barOverlay` and the lighter shade of a highlighted block only raise this contrast.
The darker edges of `'gradient'` fills lower it, but labels sit near the middle of their blocks, where the gradient is the block's own color.
If you choose your own colors, check their contrast against `label.inside.color`.
For dark colors with light labels, also set `block.highlight.shade` to a negative number, so that highlighting darkens blocks instead.

#### Hex Requirement

Each color must be a hex color, such as `'#1f77b4'` or `'#fff'`, because the chart derives the shades of its overlays, highlights, gradients, and ovals from it.
Some D3 color interpolators, such as `d3.interpolateBlues`, return `rgb()` strings instead, so convert their colors to hex:

``` javascript
chart.draw(data, {
    block: {
        fill: {
            colors: (index) => d3.color(d3.interpolateBlues(1 - (index / data.length))).formatHex(),
        },
    },
});
```

### Label/Tooltip Format

The options `label.inside.format`, `label.outside.format`, `tooltip.format`, and `accessibility.blockFormat` can each be either a function or a string.
The following keys will be substituted by the string formatter:

| Key     | Description                  |
| ------- | ---------------------------- |
| `'{l}'` | The block's supplied label.  |
| `'{v}'` | The block's raw value.       |
| `'{f}'` | The block's formatted value. |

### Tooltip Styles

The option `tooltip.style` holds the CSS properties applied to the tooltip, keyed by their CSS names.
Your properties are merged into the defaults below, and setting a property to `null` removes it.
The tooltip's border is drawn in the block's color unless you set `border` or `border-color`.

``` javascript
{
    background: 'rgb(255,255,255,0.75)',
    'border-style': 'solid',
    'border-width': '1px',
    color: '#000',
    'font-size': '14px',
    padding: '5px 15px',
    'text-align': 'center',
}
```

For example, to use a dark tooltip without a border:

``` javascript
chart.draw(data, {
    tooltip: {
        enabled: true,
        style: {
            background: '#222',
            color: '#fff',
            'border-style': null,
        },
    },
});
```

### Outside Labels

Set `label.outside.enabled` to draw labels outside the funnel.
They sit beside a funnel that flows down or up, on the right, and below a funnel that flows right or left.
Each outside label is joined to the middle of its block's outer edge by a connector.

The funnel shrinks to make room for its outside labels, so `chart.width` and `chart.height` still describe the whole chart.
By default, the room fits the widest label (or, below a horizontal funnel, the tallest), up to a third of the chart, and longer labels beside the funnel are truncated with an ellipsis.
To set the room yourself, give `label.outside.size` in pixels or as a percentage of the chart's width (or height, when horizontal).

Outside labels that would overlap, such as those of small blocks, are moved apart along the funnel in their original order, with connectors that bend to reach them.
Below a horizontal funnel, labels too wide to fit side by side are truncated with an ellipsis.
Neighboring labels are kept at least `label.outside.spacing` pixels apart.
By default, that is 4 pixels beside a vertical funnel and one font size below a horizontal one, so that labels side by side do not read as a single phrase.

When `chart.animation.duration` is set, each outside label fades in as its block grows past the start of the label's connector, and is fully shown once the block finishes.

Inside and outside labels can be shown together, such as values within the blocks and names beside them:

``` javascript
chart.draw(data, {
    label: {
        inside: {
            format: '{f}',
        },
        outside: {
            enabled: true,
            format: '{l}',
        },
    },
});
```

Outside labels sit on the page rather than on a block, so they match the page's text color by default.
The `labelColor` data option only changes inside labels.

### Curved Funnels with Gaps

Curved funnels are drawn as if seen from slightly above, so their full oval is at the top, or at the start of a horizontal funnel.
When a curved funnel has a `block.gap`, each block shows its own full oval, with the neighboring block floating over it.
Both options are in pixels, so they are easy to compare: the blocks will look most three-dimensional when `block.gap` is smaller than `chart.curve.depth`.
For example, pair a deeper curve with a small gap:

``` javascript
chart.draw(data, {
    chart: {
        curve: {
            enabled: true,
            depth: 10,
        },
    },
    block: {
        gap: 2,
    },
});
```

A shallow curve with a large gap will instead leave a wide band of empty space between the blocks.
Remember that narrower edges curve less, so the blocks at a funnel's narrow end have shallower ovals than those at its wide end.

### Accessibility

Screen readers announce the chart as a list, with one item for each block.
Each item's text comes from `accessibility.blockFormat`, independent of the visible label, so hidden or truncated labels are still announced in full.
The chart's labels, ovals, and tooltip are hidden from screen readers, as they only repeat this information visually.
Pressing the Escape key hides a shown tooltip until the mouse leaves its block, so it never has to cover anything.

Always set `accessibility.chartName` to describe the chart.
Without a name, screen readers announce only an unnamed list of blocks, leaving users to guess what the list represents.
It has no default because d3-funnel cannot know the chart's subject or language:

``` javascript
chart.draw(data, {
    accessibility: {
        chartName: 'Hiring funnel',
        blockFormat: '{l}: {f} candidates',
    },
});
```

### Event Data

Block-based events are passed a DOM `event` and a `data` object containing the following elements:

| Key                     | Type   | Description                                   |
| ----------------------- | ------ | --------------------------------------------- |
| index                   | number | The index of the block.                       |
| data                    | mixed  | The block's original data entry.              |
| node                    | object | The DOM node of the block.                    |
| value                   | number | The numerical value.                          |
| fill.raw                | string | The original block color.                     |
| fill.actual             | string | The actual color (may be a gradient).         |
| label.enabled           | bool   | Whether the block shows its labels.           |
| label.raw               | string | The unformatted label.                        |
| label.fontSize          | string | The label font size.                          |
| label.fontFamily        | string | The label font family, if any.                |
| label.inside.formatted  | string | The result of `options.label.inside.format`.  |
| label.inside.color      | string | The inside label color.                       |
| label.outside.formatted | string | The result of `options.label.outside.format`. |
| label.outside.color     | string | The outside label color.                      |

An example `data` object is below:

``` javascript
{
    index: 0,
    data: { label: 'Visitors', value: 150 },
    node: { ... },
    value: 150,
    fill: { raw: "#ff7f0e", actual: "#ff7f0e" },
    label: {
        enabled: true,
        raw: 'Visitors',
        fontSize: '14px',
        fontFamily: null,
        inside: {
            formatted: 'Visitors: 150',
            color: '#1a1a1a',
        },
        outside: {
            formatted: 'Visitors: 150',
            color: 'currentColor',
        },
    },
},
```

Because `data` holds the original entry, you can attach your own properties to each block and read them in event handlers.
For example, to open a URL when a block is clicked:

``` javascript
const data = [
    { label: 'Visitors', value: 5000, url: '/visitors' },
    { label: 'Leads', value: 2500, url: '/leads' },
];
const options = {
    events: {
        click: {
            block(event, d) {
                window.location.href = d.data.url;
            },
        },
    },
};

chart.draw(data, options);
```

### Overriding Defaults

You may wish to override the default chart options.
For example, you may wish for every funnel to have proportional lengths.
To do this, simply modify the `D3Funnel.defaults` property:

``` javascript
D3Funnel.defaults.block.proportionalLength = true;
```

Should you wish to override multiple properties at a time, you may consider using [lodash's][lodash-merge] `_.merge` or [jQuery's][jquery-extend] `$.extend`:

``` javascript
D3Funnel.defaults = _.merge(D3Funnel.defaults, {
    block: {
        proportionalLength: true,
        fill: {
            type: 'gradient',
        },
    },
    label: {
        inside: {
            format: '{l}: ${f}',
        },
    },
});
```

## Advanced Data Options

In the examples above, `label` and `value` were required descriptions of a block within the funnel.
Below is a complete list of all block-level options:

| Option          | Type   | Description                                                     | Example       |
| --------------- | ------ | --------------------------------------------------------------- | ------------- |
| label           | mixed  | **Required.** The label to associate with the block.            | `'Students'`  |
| value           | number | **Required.** The value (or count) to associate with the block. | `500`         |
| fillColor       | string | A row-level override for `block.fill.colors`. Hex only.         | `'#702963'`   |
| formattedValue  | mixed  | A row-level override of the `{f}` formatted value.              | `'USD: $150'` |
| hideLabel       | bool   | Whether to hide the formatted labels for this block.            | `true`        |
| labelColor      | string | A row-level override for `label.inside.color`. Hex only.        | `'#333'`      |
| labelFontSize   | string | A row-level override for `label.fontSize`.                      | `'18px'`      |
| labelFontFamily | string | A row-level override for `label.fontFamily`.                    | `'Georgia'`   |

## API

Additional methods beyond `draw()` are accessible after instantiating the chart:

### `drawLabel(index, overrides?)`

Redraws the labels of the block at `index`, optionally with a different `fontSize`, `fontFamily`, `inside.color`, or `outside.color`.
The overrides take the same shape as the block's `label` [event data](#event-data).
Overrides apply only to that drawing, so calling `drawLabel(index)` again restores the block's original labels.
They do not change the room set aside for outside labels, so a larger outside label may be truncated.
For example, to enlarge a block's label while the mouse is over it:

``` javascript
const options = {
    events: {
        mouseover: {
            block(event, d) {
                chart.drawLabel(d.index, { fontSize: '18px' });
            },
        },
        mouseout: {
            block(event, d) {
                chart.drawLabel(d.index);
            },
        },
    },
};
```

### `destroy()`

Removes the funnel and its events from the DOM.

# License

MIT license.

[d3]: http://d3js.org/
[examples]: http://jakezatecky.github.io/d3-funnel/
[jquery-extend]: https://api.jquery.com/jquery.extend/
[lodash-merge]: https://lodash.com/docs#merge
