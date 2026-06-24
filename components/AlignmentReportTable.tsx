import React from 'react';

interface Violation {
  id: string;
  principleName: string;
  severity: string;
  rationale: string;
}

interface AlignmentReport {
  id: string;
  featureName: string;
  status: boolean;
  createdAt: string;
  violations: Violation[];
}

export const AlignmentReportTable: React.FC<{ reports: AlignmentReport[] }> = ({ reports }) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white border border-gray-200">
        <thead>
          <tr className="bg-gray-100">
            <th className="px-4 py-2 border">Date</th>
            <th className="px-4 py-2 border">Feature</th>
            <th className="px-4 py-2 border">Status</th>
            <th className="px-4 py-2 border">Violations</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => (
            <tr key={report.id} className="hover:bg-gray-50">
              <td className="px-4 py-2 border">{new Date(report.createdAt).toLocaleDateString()}</td>
              <td className="px-4 py-2 border">{report.featureName}</td>
              <td className="px-4 py-2 border">
                <span className={report.status ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>
                  {report.status ? 'PASS' : 'FAIL'}
                </span>
              </td>
              <td className="px-4 py-2 border">
                {report.violations.length > 0 ? (
                  <ul className="list-disc pl-5">
                    {report.violations.map((v) => (
                      <li key={v.id} className="text-sm">
                        <span className="font-semibold">{v.principleName}</span> ({v.severity}): {v.rationale}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-gray-500 italic">None</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
