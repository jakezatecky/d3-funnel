/**
 * Arranges labels along a single axis so that they do not overlap.
 */
class LabelArranger {
    /**
     * Returns the centers of the given labels, spread apart so that no two overlap. Labels that
     * would overlap are grouped together, and each group is centered as closely as possible on its
     * labels' desired centers while staying between the start and end. Labels that cannot all fit
     * run past the end.
     *
     * @param {Array}  labels  Each with a desired `center` and a `size`, in order of their centers.
     * @param {Number} start   The lowest position that a label can occupy.
     * @param {Number} end     The highest position that a label can occupy.
     * @param {Number} spacing The space to leave between neighboring labels.
     *
     * @return {Array} The center of each label, in the same order.
     */
    static spread(labels, start, end, spacing) {
        const groups = [];

        labels.forEach((label) => {
            let group = LabelArranger.makeGroup([label], start, end, spacing);

            // Merge the group into the one before it for as long as the two overlap, as merging
            // can move the group back into an earlier one
            while (groups.length > 0) {
                const previous = groups[groups.length - 1];

                if (previous.start + previous.size + spacing <= group.start) {
                    break;
                }

                groups.pop();
                group = LabelArranger.makeGroup(
                    [...previous.labels, ...group.labels],
                    start,
                    end,
                    spacing,
                );
            }

            groups.push(group);
        });

        // Lay out each group's labels end to end
        return groups.flatMap((group) => {
            let position = group.start;

            return group.labels.map(({ size }) => {
                const center = position + (size / 2);

                position += size + spacing;

                return center;
            });
        });
    }

    /**
     * Returns a group of labels laid out end to end, starting where the labels are closest to
     * their desired centers on average, but no earlier than the start or later than the end allows.
     *
     * @param {Array}  labels
     * @param {Number} start
     * @param {Number} end
     * @param {Number} spacing
     *
     * @return {{labels: Array, start: Number, size: Number}}
     */
    static makeGroup(labels, start, end, spacing) {
        // Each label suggests the group start that would put it on its desired center
        let offset = 0;
        let suggestedStarts = 0;

        labels.forEach(({ center, size }) => {
            suggestedStarts += center - (size / 2) - offset;
            offset += size + spacing;
        });

        const size = offset - spacing;
        const idealStart = suggestedStarts / labels.length;

        return {
            labels,
            start: Math.max(Math.min(idealStart, end - size), start),
            size,
        };
    }

    /**
     * Returns the largest size that labels can be limited to so that they all fit in the
     * available space, or null if they already fit. Labels smaller than the limit keep their size,
     * leaving more room for the others.
     *
     * @param {Array}  sizes
     * @param {Number} available
     * @param {Number} spacing   The space to leave between neighboring labels.
     *
     * @return {Number|null}
     */
    static getSizeLimit(sizes, available, spacing) {
        let room = available - (spacing * (sizes.length - 1));

        if (sizes.reduce((total, size) => total + size, 0) <= room) {
            return null;
        }

        // Offer each label an equal share of the room, smallest first. A label that fits in its
        // share keeps its size and leaves the rest of its share to the larger labels
        const sorted = [...sizes].sort((a, b) => a - b);

        for (let i = 0; i < sorted.length; i += 1) {
            const share = room / (sorted.length - i);

            if (sorted[i] > share) {
                return Math.max(share, 0);
            }

            room -= sorted[i];
        }

        return null;
    }
}

export default LabelArranger;
