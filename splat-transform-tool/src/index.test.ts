import { DataTable, Column } from './data-table';

describe('combine', () => {
    it('should combine two data tables', () => {
        // Create two simple data tables
        const table1 = new DataTable([
            new Column('x', new Float32Array([1, 2, 3])),
            new Column('y', new Float32Array([4, 5, 6])),
        ]);
        const table2 = new DataTable([
            new Column('x', new Float32Array([7, 8, 9])),
            new Column('z', new Float32Array([10, 11, 12])),
        ]);

        // @ts-ignore
        const combined = combine([table1, table2]);

        // Check the combined table
        expect(combined.numRows).toBe(6);
        expect(combined.columns.length).toBe(3);
        expect(combined.hasColumn('x')).toBe(true);
        expect(combined.hasColumn('y')).toBe(true);
        expect(combined.hasColumn('z')).toBe(true);

        // Check the data in the combined table
        const xColumn = combined.getColumn('x');
        expect(xColumn.data).toEqual(new Float32Array([1, 2, 3, 7, 8, 9]));

        const yColumn = combined.getColumn('y');
        expect(yColumn.data).toEqual(new Float32Array([4, 5, 6, 0, 0, 0]));

        const zColumn = combined.getColumn('z');
        expect(zColumn.data).toEqual(new Float32Array([0, 0, 0, 10, 11, 12]));
    });
});
