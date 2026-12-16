class Labeler {
    /**
     * @param {Object} options The `label` options.
     *
     * @return {void}
     */
    constructor(options) {
        this.options = options;
    }

    /**
     * Draw a block's inside label into the block's group, replacing any inside label already drawn
     * there.
     *
     * @param {Object} group  The block's <g> selection.
     * @param {Object} label  The block's `label` data.
     * @param {Object} bounds The part of the block that the label can occupy, with `centerX`,
     *                        `top`, `bottom`, and a `getWidthAt(y)` function.
     *
     * @return {void}
     */
    drawInside(group, label, bounds) {
        const { inside } = this.options;

        // Remove any existing label
        group.select('[data-label-type="inside"]').remove();

        if (!inside.enabled || !label.enabled) {
            return;
        }

        const lines = label.inside.formatted.split('\n');
        const { text, lineHeight } = this.appendText(group, label, label.inside.color);

        text.attr('data-label-type', 'inside')
            .attr('text-anchor', 'middle');

        // Center the text horizontally, at the vertical center of all its lines
        const x = bounds.centerX;
        const y = this.getTextY(bounds, lines.length, lineHeight);

        // The block is narrowest at either the top or bottom of each line
        const getMaxWidth = inside.overflow !== 'ellipsis' ? null : (lineY) => Math.min(
            bounds.getWidthAt(lineY - (lineHeight / 2)),
            bounds.getWidthAt(lineY + (lineHeight / 2)),
        ) - (2 * inside.padding);

        this.writeLines(text, lines, {
            x,
            y,
            lineHeight,
            getMaxWidth,
        });
    }

    /**
     * Draw a block's outside label and its connector into the block's group, replacing any outside
     * label already drawn there.
     *
     * @param {Object} group    The block's <g> selection.
     * @param {Object} label    The block's `label` data.
     * @param {Object} position Where to draw the label, with the `side` of the funnel it is on
     *                          (`right` or `bottom`), the `edge` point of the block that its
     *                          connector starts from, the `elbow` point where the connector leaves
     *                          the funnel's region and turns toward the label, the `x` and `y`
     *                          position where the label starts, and the `maxWidth` of each line,
     *                          or null if unlimited.
     *
     * @return {void}
     */
    drawOutside(group, label, {
        side,
        edge,
        elbow,
        x,
        y,
        maxWidth,
    }) {
        const { outside } = this.options;
        const isBelow = side === 'bottom';

        // Remove any existing label
        group.select('[data-label-type="outside"]').remove();

        if (!outside.enabled || !label.enabled) {
            return;
        }

        const container = group.append('g')
            .attr('data-label-type', 'outside')
            .attr('aria-hidden', 'true');

        // Connect the label to the middle of the block's outer edge, stopping short of the label.
        // The connector leaves the funnel's region straight and only turns toward a label that was
        // moved aside, so that it never crosses the funnel
        if (outside.connector.enabled) {
            const end = isBelow ?
                { x, y: y - outside.padding } :
                { x: x - outside.padding, y };
            const points = [edge, elbow, end].map((point) => `${point.x},${point.y}`);

            container.append('polyline')
                .attr('points', points.join(' '))
                .attr('fill', 'none')
                .attr('stroke', outside.connector.color ?? label.outside.color)
                .attr('stroke-width', outside.connector.width)
                .attr('pointer-events', 'none');
        }

        const lines = label.outside.formatted.split('\n');
        const { text, lineHeight } = this.appendText(container, label, label.outside.color);

        // Labels beside the funnel start at their column and are centered on their connector.
        // Labels below the funnel are centered on their connector and hang from their row
        text.attr('text-anchor', isBelow ? 'middle' : 'start');

        this.writeLines(text, lines, {
            x,
            y: isBelow ? y + ((lineHeight * lines.length) / 2) : y,
            lineHeight,
            getMaxWidth: maxWidth === null ? null : () => maxWidth,
        });
    }

    /**
     * Returns the size of each outside label as drawn within the given parent: the width of its
     * widest line, the height of all its lines, and its rendered font size. Hidden labels have no
     * size.
     *
     * @param {Object} parent A selection for an element attached to the document, which the
     *                        labels inherit their styles from.
     * @param {Array}  labels Each block's `label` data.
     *
     * @return {Array} Each as `{width: Number, height: Number, fontSize: Number}`.
     */
    measureOutside(parent, labels) {
        // Measure the labels in a hidden SVG, as text only has a size once it is drawn
        const svg = parent.append('svg')
            .attr('aria-hidden', 'true')
            .style('position', 'absolute')
            .style('visibility', 'hidden');

        const sizes = labels.map((label) => {
            if (!label.enabled) {
                return { width: 0, height: 0, fontSize: 0 };
            }

            const lines = label.outside.formatted.split('\n');
            const { text, fontSize, lineHeight } = this.appendText(svg, label, null);
            const widths = lines.map((line) => (
                text.append('tspan').text(line).node().getComputedTextLength()
            ));

            return {
                width: Math.max(...widths),
                height: lineHeight * lines.length,
                fontSize,
            };
        });

        svg.remove();

        return sizes;
    }

    /**
     * Append an empty text element in a label's font to the given parent.
     *
     * @param {Object}      parent
     * @param {Object}      label  The block's `label` data.
     * @param {string|null} color
     *
     * @return {{text: Object, lineHeight: Number}}
     */
    appendText(parent, label, color) {
        const text = parent.append('text')
            .attr('fill', color)
            .attr('font-size', label.fontSize)
            .attr('font-family', label.fontFamily)
            .attr('dominant-baseline', 'middle')
            .attr('pointer-events', 'none')
            // The block's group already gives screen readers its accessible text
            .attr('aria-hidden', 'true');

        // Lines are spaced by the rendered font size, which is only known once the text exists.
        // Fall back to the configured size if the chart is not attached to the document
        const fontSize = parseFloat(window.getComputedStyle(text.node()).fontSize) ||
            parseFloat(label.fontSize);

        return {
            text,
            fontSize,
            lineHeight: fontSize * this.options.lineHeight,
        };
    }

    /**
     * Write each line of a label into its text element, centered as a whole on the given y
     * position.
     *
     * @param {Object} text
     * @param {Array}  lines
     * @param {Object} layout The `x` and `y` position of the text, its `lineHeight`, and a
     *                        `getMaxWidth(lineY)` function that returns the width a line centered
     *                        on `lineY` can occupy, or null if the width is unlimited.
     *
     * @return {void}
     */
    writeLines(text, lines, {
        x,
        y,
        lineHeight,
        getMaxWidth,
    }) {
        const firstLineY = y - ((lineHeight * (lines.length - 1)) / 2);

        text.attr('x', x).attr('y', y);

        lines.forEach((line, i) => {
            // Each line is offset from the one before it
            const tspan = text.append('tspan')
                .attr('x', x)
                .attr('dy', i === 0 ? firstLineY - y : lineHeight)
                .text(line);

            if (getMaxWidth !== null) {
                this.truncateText(tspan.node(), getMaxWidth(firstLineY + (lineHeight * i)));
            }
        });
    }

    /**
     * Returns the y position of the vertical center of an inside label's text, according to the
     * `label.inside.verticalAlign` option.
     *
     * @param {Object} bounds
     * @param {Number} lineCount
     * @param {Number} lineHeight
     *
     * @return {Number}
     */
    getTextY({ top, bottom }, lineCount, lineHeight) {
        const { padding, verticalAlign } = this.options.inside;
        const offset = padding + ((lineHeight * lineCount) / 2);

        if (verticalAlign === 'top') {
            return top + offset;
        }

        if (verticalAlign === 'bottom') {
            return bottom - offset;
        }

        return (top + bottom) / 2;
    }

    /**
     * Shorten the text of the given element with an ellipsis until it is no wider than the given
     * width.
     *
     * @param {SVGTextContentElement} node
     * @param {Number}                maxWidth
     *
     * @return {void}
     */
    /* eslint-disable no-param-reassign */
    truncateText(node, maxWidth) {
        if (node.getComputedTextLength() <= maxWidth) {
            return;
        }

        // Split by code point to avoid breaking apart surrogate pairs
        const chars = Array.from(node.textContent);
        const truncate = (length) => `${chars.slice(0, length).join('').trimEnd()}…`;

        // Binary search for the longest prefix that fits
        let low = 0;
        let high = chars.length - 1;

        while (low < high) {
            const mid = Math.ceil((low + high) / 2);

            node.textContent = truncate(mid);

            if (node.getComputedTextLength() <= maxWidth) {
                low = mid;
            } else {
                high = mid - 1;
            }
        }

        node.textContent = truncate(low);

        // Hide the text entirely if not even the ellipsis fits
        if (node.getComputedTextLength() > maxWidth) {
            node.textContent = '';
        }
    }
    /* eslint-enable no-param-reassign */
}

export default Labeler;
