import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Dashboard from '../../components/Dashboard';

describe('Component Tests — Dashboard (CT-06)', () => {
  it('CT-06: merender seluruh nilai statistik dan persentase progres sesuai data', () => {
    render(
      <Dashboard
        stats={{
          total: 10,
          pending: 4,
          completed: 6,
          highPriority: 3,
        }}
      />
    );

    expect(screen.getByText('Total Tugas')).toBeInTheDocument();
    expect(screen.getByText('Belum Selesai')).toBeInTheDocument();
    expect(screen.getByText('Selesai')).toBeInTheDocument();
    expect(screen.getByText('Prioritas Tinggi')).toBeInTheDocument();

    expect(screen.getByTestId('stat-value-total')).toHaveTextContent('10');
    expect(screen.getByTestId('stat-value-pending')).toHaveTextContent('4');
    expect(screen.getByTestId('stat-value-completed')).toHaveTextContent('6');
    expect(screen.getByTestId('stat-value-high-priority')).toHaveTextContent(
      '3'
    );
    expect(screen.getByTestId('completion-rate')).toHaveTextContent(
      '60% (6/10 selesai)'
    );
  });

  it('menampilkan angka 0 dan 0% saat belum ada tugas', () => {
    render(
      <Dashboard
        stats={{ total: 0, pending: 0, completed: 0, highPriority: 0 }}
      />
    );

    expect(screen.getByTestId('stat-value-total')).toHaveTextContent('0');
    expect(screen.getByTestId('completion-rate')).toHaveTextContent(
      '0% (0/0 selesai)'
    );
  });
});
