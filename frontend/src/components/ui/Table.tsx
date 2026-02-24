import React from 'react';

interface TableProps {
  children: React.ReactNode;
  className?: string;
}

interface TableHeaderProps {
  children: React.ReactNode;
  className?: string;
}

interface TableRowProps {
  children: React.ReactNode;
  className?: string;
}

interface TableCellProps {
  children: React.ReactNode;
  className?: string;
}

const Table: React.FC<TableProps> = ({ children, className = '' }) => {
  return (
    <div className={`w-full border border-borderSoft rounded-xl overflow-hidden ${className}`}>
      <table className="w-full">
        {children}
      </table>
    </div>
  );
};

const TableHeader: React.FC<TableHeaderProps> = ({ children, className = '' }) => {
  return (
    <thead className={`bg-elementBg ${className}`}>
      {children}
    </thead>
  );
};

const TableBody: React.FC<TableProps> = ({ children, className = '' }) => {
  return (
    <tbody className={className}>
      {children}
    </tbody>
  );
};

const TableRow: React.FC<TableRowProps> = ({ children, className = '' }) => {
  return (
    <tr className={`border-t border-borderSoft hover:bg-primarySoft ${className}`}>
      {children}
    </tr>
  );
};

const TableCell: React.FC<TableCellProps> = ({ children, className = '' }) => {
  return (
    <td className={`p-3 text-textPrimary ${className}`}>
      {children}
    </td>
  );
};

const TableHead: React.FC<TableCellProps> = ({ children, className = '' }) => {
  return (
    <th className={`p-3 text-left font-semibold text-textPrimary ${className}`}>
      {children}
    </th>
  );
};

export { 
  Table, 
  TableHeader, 
  TableBody, 
  TableRow, 
  TableCell, 
  TableHead 
};
