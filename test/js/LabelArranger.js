import { assert } from 'chai';

import LabelArranger from '#js/LabelArranger.js';

describe('LabelArranger', () => {
    describe('spread', () => {
        // Labels of the given size, centered at each of the given positions
        function spread(centers, {
            size = 10,
            start = 0,
            end = 100,
            spacing = 0,
        } = {}) {
            return LabelArranger.spread(
                centers.map((center) => ({ center, size })),
                start,
                end,
                spacing,
            );
        }

        it('should leave labels that do not overlap where they are', () => {
            assert.deepEqual([10, 30, 50], spread([10, 30, 50]));
        });

        it('should move overlapping labels apart evenly around their desired centers', () => {
            assert.deepEqual([45, 55], spread([50, 50]));
        });

        it('should leave the given spacing between labels', () => {
            assert.deepEqual([43, 57], spread([50, 50], { spacing: 4 }));
        });

        it('should merge groups that collide after spreading', () => {
            // The first two labels spread to 40 and 50, into the third, so all three are then
            // centered together
            assert.deepEqual([39, 49, 59], spread([44, 46, 57]));
        });

        it('should keep labels within the start and end', () => {
            assert.deepEqual([5, 15], spread([0, 0]));
            assert.deepEqual([85, 95], spread([100, 100]));
        });

        it('should let labels that cannot all fit run past the end', () => {
            assert.deepEqual([5, 15, 25], spread([10, 10, 10], { end: 20 }));
        });

        it('should handle labels of different sizes', () => {
            const centers = LabelArranger.spread([
                { center: 50, size: 20 },
                { center: 50, size: 10 },
            ], 0, 100, 0);

            // The labels span 30px, centered as closely as possible on their shared center
            assert.deepEqual([42.5, 57.5], centers);
        });
    });

    describe('getSizeLimit', () => {
        it('should return null when the labels already fit', () => {
            assert.isNull(LabelArranger.getSizeLimit([20, 30], 100, 10));
        });

        it('should split the room equally among labels that are all too large', () => {
            // 100px, less 10px between two labels, split in two
            assert.equal(45, LabelArranger.getSizeLimit([80, 80], 100, 10));
        });

        it('should give the room that small labels leave to the larger ones', () => {
            // The 10px label keeps its size, leaving 80px for the other two
            assert.equal(40, LabelArranger.getSizeLimit([10, 80, 80], 100, 5));
        });

        it('should never return a negative size', () => {
            assert.equal(0, LabelArranger.getSizeLimit([10, 10, 10], 10, 10));
        });
    });
});
