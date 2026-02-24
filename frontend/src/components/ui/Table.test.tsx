import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Table, TableHeader, TableBody, TableRow, TableCell, TableHead } from './Table'

describe('Table', () => {
  it('renders children correctly', () => {
    render(
      <Table>
        <tbody>
          <tr>
            <td>Cell</td>
          </tr>
        </tbody>
      </Table>
    )
    expect(screen.getByText('Cell')).toBeInTheDocument()
  })

  it('applies custom className', () => {
    const { container } = render(<Table className="custom-table">Content</Table>)
    expect(container.firstChild).toHaveClass('custom-table')
  })

  it('wraps table in container with border', () => {
    const { container } = render(<Table>Content</Table>)
    expect(container.firstChild).toHaveClass('border-borderSoft')
    expect(container.firstChild).toHaveClass('rounded-xl')
  })
})

describe('TableHeader', () => {
  it('renders children correctly', () => {
    render(
      <table>
        <TableHeader>
          <tr>
            <th>Header</th>
          </tr>
        </TableHeader>
      </table>
    )
    expect(screen.getByText('Header')).toBeInTheDocument()
  })

  it('renders as thead element', () => {
    const { container } = render(
      <table>
        <TableHeader>Header</TableHeader>
      </table>
    )
    expect(container.querySelector('thead')).toBeInTheDocument()
  })
})

describe('TableBody', () => {
  it('renders children correctly', () => {
    render(
      <table>
        <TableBody>
          <tr>
            <td>Body</td>
          </tr>
        </TableBody>
      </table>
    )
    expect(screen.getByText('Body')).toBeInTheDocument()
  })

  it('renders as tbody element', () => {
    const { container } = render(
      <table>
        <TableBody>Body</TableBody>
      </table>
    )
    expect(container.querySelector('tbody')).toBeInTheDocument()
  })
})

describe('TableRow', () => {
  it('renders children correctly', () => {
    render(
      <table>
        <tbody>
          <TableRow>
            <td>Row Cell</td>
          </TableRow>
        </tbody>
      </table>
    )
    expect(screen.getByText('Row Cell')).toBeInTheDocument()
  })

  it('applies hover class', () => {
    const { container } = render(
      <table>
        <tbody>
          <TableRow>Row</TableRow>
        </tbody>
      </table>
    )
    expect(container.querySelector('tr')).toHaveClass('hover:bg-primarySoft')
  })
})

describe('TableCell', () => {
  it('renders children correctly', () => {
    render(
      <table>
        <tbody>
          <tr>
            <TableCell>Cell Content</TableCell>
          </tr>
        </tbody>
      </table>
    )
    expect(screen.getByText('Cell Content')).toBeInTheDocument()
  })

  it('renders as td element', () => {
    const { container } = render(
      <table>
        <tbody>
          <tr>
            <TableCell>Cell</TableCell>
          </tr>
        </tbody>
      </table>
    )
    expect(container.querySelector('td')).toBeInTheDocument()
  })

  it('applies padding class', () => {
    const { container } = render(
      <table>
        <tbody>
          <tr>
            <TableCell>Cell</TableCell>
          </tr>
        </tbody>
      </table>
    )
    expect(container.querySelector('td')).toHaveClass('p-3')
  })
})

describe('TableHead', () => {
  it('renders children correctly', () => {
    render(
      <table>
        <thead>
          <tr>
            <TableHead>Header Cell</TableHead>
          </tr>
        </thead>
      </table>
    )
    expect(screen.getByText('Header Cell')).toBeInTheDocument()
  })

  it('renders as th element', () => {
    const { container } = render(
      <table>
        <thead>
          <tr>
            <TableHead>Header</TableHead>
          </tr>
        </thead>
      </table>
    )
    expect(container.querySelector('th')).toBeInTheDocument()
  })

  it('applies font-semibold class', () => {
    const { container } = render(
      <table>
        <thead>
          <tr>
            <TableHead>Header</TableHead>
          </tr>
        </thead>
      </table>
    )
    expect(container.querySelector('th')).toHaveClass('font-semibold')
  })
})

describe('Table composition', () => {
  it('renders a complete table with all components', () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>John Doe</TableCell>
            <TableCell>john@example.com</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Jane Doe</TableCell>
            <TableCell>jane@example.com</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )

    expect(screen.getByText('Name')).toBeInTheDocument()
    expect(screen.getByText('Email')).toBeInTheDocument()
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('jane@example.com')).toBeInTheDocument()
  })
})
