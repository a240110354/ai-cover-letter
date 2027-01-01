import { renderInline } from "@/components/native/inline";

type TableView = {
  caption?: string;
  columns: string[];
  rows: { cells: string[] }[];
  lastCheckedAt?: string;
};

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Formats an ISO date without Date parsing, so server and client agree. */
function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  const monthIndex = Number(month) - 1;
  if (!year || monthIndex < 0 || monthIndex > 11 || !day) return iso;
  return `${Number(day)} ${MONTHS[monthIndex]} ${year}`;
}

/**
 * A dated comparison table. Kept inside .ss-scroll so narrow screens pan it
 * instead of squashing it; lastCheckedAt stays visible once under the table.
 */
export function DataTable({ table, tintColumn }: { table: TableView; tintColumn?: number }) {
  return (
    <div className="ss-scroll">
      <table className="cl-table">
        {table.caption ? <caption>{table.caption}</caption> : null}
        <thead>
          <tr>
            {table.columns.map((column, index) => (
              <th key={index} scope="col" className={index === tintColumn ? "cl-tint" : undefined}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.cells.map((cell, cellIndex) =>
                cellIndex === 0 ? (
                  <th key={cellIndex} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={cellIndex} className={cellIndex === tintColumn ? "cl-tint" : undefined}>
                    {renderInline(cell)}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {table.lastCheckedAt ? <p className="cl-checked">Checked on {formatDate(table.lastCheckedAt)}.</p> : null}
    </div>
  );
}
