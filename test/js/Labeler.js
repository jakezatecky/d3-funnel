import { select } from 'd3';
import { assert } from 'chai';

import Labeler from '#js/Labeler.js';

describe('Labeler', () => {
    let container;
    let group;

    function getLabeler(insideOptions = {}, outsideOptions = {}) {
        return new Labeler({
            lineHeight: 1,
            inside: {
                enabled: true,
                verticalAlign: 'middle',
                overflow: 'visible',
                padding: 5,
                ...insideOptions,
            },
            outside: {
                enabled: true,
                padding: 5,
                connector: {
                    enabled: true,
                    color: null,
                    width: 1,
                },
                ...outsideOptions,
            },
        });
    }

    function getLabel({
        enabled = true,
        formatted = 'Label',
        outsideFormatted = 'Outside',
    } = {}) {
        return {
            enabled,
            fontSize: '20px',
            fontFamily: null,
            inside: {
                formatted,
                color: '#fff',
            },
            outside: {
                formatted: outsideFormatted,
                color: 'currentColor',
            },
        };
    }

    function getPosition(position = {}) {
        return {
            side: 'right',
            edge: { x: 100, y: 50 },
            elbow: { x: 130, y: 50 },
            x: 150,
            y: 50,
            maxWidth: null,
            ...position,
        };
    }

    function getOutside() {
        return container.querySelector('[data-label-type="outside"]');
    }

    function getBounds(bounds = {}) {
        return {
            centerX: 150,
            top: 0,
            bottom: 100,
            getWidthAt: () => 300,
            ...bounds,
        };
    }

    function getText() {
        return container.querySelector('text');
    }

    function getLines() {
        return Array.from(container.querySelectorAll('tspan'));
    }

    beforeEach(() => {
        container = document.createElement('div');
        document.body.appendChild(container);
        group = select(container).append('svg').append('g');
    });

    afterEach(() => {
        container.remove();
    });

    describe('drawInside', () => {
        it('should draw each line of the label at the center of the bounds', () => {
            getLabeler().drawInside(group, getLabel({ formatted: 'First\nSecond' }), getBounds());

            assert.equal('150', getText().getAttribute('x'));
            assert.deepEqual(['First', 'Second'], getLines().map((line) => line.textContent));
        });

        it('should replace an existing label', () => {
            const labeler = getLabeler();

            labeler.drawInside(group, getLabel({ formatted: 'First' }), getBounds());
            labeler.drawInside(group, getLabel({ formatted: 'Second' }), getBounds());

            assert.equal(1, container.querySelectorAll('text').length);
            assert.equal('Second', getText().textContent);
        });

        it('should remove an existing label when the block hides its labels', () => {
            const labeler = getLabeler();

            labeler.drawInside(group, getLabel(), getBounds());
            labeler.drawInside(group, getLabel({ enabled: false }), getBounds());

            assert.isNull(getText());
        });

        it('should draw nothing when inside labels are disabled', () => {
            getLabeler({ enabled: false }).drawInside(group, getLabel(), getBounds());

            assert.isNull(getText());
        });

        it('should align the label within the top and bottom of the bounds', () => {
            const getY = (verticalAlign) => {
                getLabeler({ verticalAlign }).drawInside(group, getLabel(), getBounds());

                return parseFloat(getText().getAttribute('y'));
            };

            // Half of a 20px line plus 5px padding from the edge
            assert.equal(15, getY('top'));
            assert.equal(50, getY('middle'));
            assert.equal(85, getY('bottom'));
        });

        it('should fit each line within the narrowest width across its height', () => {
            const ys = [];
            const getWidthAt = (y) => {
                ys.push(y);

                return y < 50 ? 1000 : 40;
            };

            getLabeler({ overflow: 'ellipsis' }).drawInside(
                group,
                getLabel({ formatted: 'A label that is much too long' }),
                getBounds({ getWidthAt }),
            );

            // The 20px line is centered at y = 50
            assert.deepEqual([40, 60], ys);

            // The 40px width, minus 5px padding on each side
            assert.isTrue(getText().textContent.endsWith('…'));
            assert.isAtMost(getLines()[0].getComputedTextLength(), 30);
        });

        it('should leave the outside label in place', () => {
            const labeler = getLabeler();

            labeler.drawOutside(group, getLabel(), getPosition());
            labeler.drawInside(group, getLabel(), getBounds());
            labeler.drawInside(group, getLabel(), getBounds());

            assert.equal('Outside', getOutside().textContent);
            assert.equal(2, container.querySelectorAll('text').length);
        });
    });

    describe('drawOutside', () => {
        function getConnectorNode() {
            return getOutside().querySelector('polyline');
        }

        // The connector's points, as [x, y] pairs
        function getConnector() {
            return getConnectorNode().getAttribute('points').split(' ').map((point) => (
                point.split(',').map(parseFloat)
            ));
        }

        function getOutsideText() {
            return getOutside().querySelector('text');
        }

        it('should start a label beside the funnel at its column, centered on its connector', () => {
            getLabeler().drawOutside(group, getLabel(), getPosition());

            const text = getOutsideText();

            assert.equal('150', text.getAttribute('x'));
            assert.equal('50', text.getAttribute('y'));
            assert.equal('start', text.getAttribute('text-anchor'));
            assert.equal('Outside', text.textContent);
        });

        it('should connect the block\'s edge to a label beside the funnel', () => {
            getLabeler().drawOutside(group, getLabel(), getPosition());

            // The connector stops 5px short of the label
            assert.deepEqual([[100, 50], [130, 50], [145, 50]], getConnector());
        });

        it('should turn the connector toward a label that was moved aside at its elbow', () => {
            getLabeler().drawOutside(group, getLabel(), getPosition({ y: 70 }));

            assert.deepEqual([[100, 50], [130, 50], [145, 70]], getConnector());
        });

        it('should center a label below the funnel on its connector, hanging from its row', () => {
            const label = getLabel({ outsideFormatted: 'First\nSecond' });

            getLabeler().drawOutside(group, label, getPosition({
                side: 'bottom',
                edge: { x: 80, y: 100 },
                elbow: { x: 80, y: 105 },
                x: 80,
                y: 120,
            }));

            const text = getOutsideText();

            // The row, plus half of two 20px lines
            assert.equal('80', text.getAttribute('x'));
            assert.equal('140', text.getAttribute('y'));
            assert.equal('middle', text.getAttribute('text-anchor'));

            // The connector stops 5px short of the label
            assert.deepEqual([[80, 100], [80, 105], [80, 115]], getConnector());
        });

        it('should color the label and connector with the label color by default', () => {
            getLabeler().drawOutside(group, getLabel(), getPosition());

            assert.equal('currentColor', getOutsideText().getAttribute('fill'));
            assert.equal('currentColor', getConnectorNode().getAttribute('stroke'));
            assert.equal('none', getConnectorNode().getAttribute('fill'));
        });

        it('should style the connector as configured', () => {
            getLabeler({}, {
                connector: {
                    enabled: true,
                    color: '#999',
                    width: 2,
                },
            }).drawOutside(group, getLabel(), getPosition());

            assert.equal('#999', getConnectorNode().getAttribute('stroke'));
            assert.equal('2', getConnectorNode().getAttribute('stroke-width'));
        });

        it('should not draw a connector when disabled', () => {
            getLabeler({}, {
                connector: { enabled: false },
            }).drawOutside(group, getLabel(), getPosition());

            assert.isNull(getConnectorNode());
            assert.isNotNull(getOutsideText());
        });

        it('should truncate lines wider than the maximum width', () => {
            getLabeler().drawOutside(
                group,
                getLabel({ outsideFormatted: 'A label that is much too long' }),
                getPosition({ maxWidth: 40 }),
            );

            const [line] = getOutsideText().querySelectorAll('tspan');

            assert.isTrue(line.textContent.endsWith('…'));
            assert.isAtMost(line.getComputedTextLength(), 40);
        });

        it('should replace an existing outside label and leave the inside label in place', () => {
            const labeler = getLabeler();

            labeler.drawInside(group, getLabel(), getBounds());
            labeler.drawOutside(group, getLabel({ outsideFormatted: 'First' }), getPosition());
            labeler.drawOutside(group, getLabel({ outsideFormatted: 'Second' }), getPosition());

            const outsides = container.querySelectorAll('[data-label-type="outside"]');

            assert.equal(1, outsides.length);
            assert.equal('Second', outsides[0].textContent);
            assert.equal('Label', container.querySelector('[data-label-type="inside"]').textContent);
        });

        it('should remove an existing label when the block hides its labels', () => {
            const labeler = getLabeler();

            labeler.drawOutside(group, getLabel(), getPosition());
            labeler.drawOutside(group, getLabel({ enabled: false }), getPosition());

            assert.isNull(getOutside());
        });

        it('should draw nothing when outside labels are disabled', () => {
            getLabeler({}, { enabled: false }).drawOutside(group, getLabel(), getPosition());

            assert.isNull(getOutside());
        });
    });

    describe('measureOutside', () => {
        function measure(texts) {
            return getLabeler().measureOutside(
                select(container),
                texts.map((text) => getLabel({ outsideFormatted: text })),
            );
        }

        it('should measure each label by its widest line and all of its lines', () => {
            const [short, long] = measure(['A', 'Much longer\nB']);
            const [longestLine] = measure(['Much longer']);

            assert.equal(longestLine.width, long.width);
            assert.isAbove(long.width, short.width);

            // One and two 20px lines
            assert.equal(20, short.height);
            assert.equal(40, long.height);
            assert.equal(20, short.fontSize);
        });

        it('should give hidden labels no size', () => {
            const labeler = getLabeler();
            const sizes = labeler.measureOutside(select(container), [
                getLabel({ enabled: false, outsideFormatted: 'Hidden\nlabel' }),
            ]);

            assert.deepEqual([{ width: 0, height: 0, fontSize: 0 }], sizes);
        });

        it('should remove the elements it measures with', () => {
            measure(['A']);

            assert.equal(1, container.querySelectorAll('svg').length);
        });
    });
});
