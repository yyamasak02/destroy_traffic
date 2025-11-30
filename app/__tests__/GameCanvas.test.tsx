import { render, screen, fireEvent } from '@testing-library/react';
import GameCanvas from '../components/GameCanvas';

// Define a type for the mocked CanvasRenderingContext2D
type MockCanvasRenderingContext2D = {
  fillStyle: string;
  fillRect: jest.Mock;
  strokeStyle: string;
  setLineDash: jest.Mock;
  lineWidth: number;
  beginPath: jest.Mock;
  moveTo: jest.Mock;
  lineTo: jest.Mock;
  stroke: jest.Mock;
  globalAlpha: number;
  arc: jest.Mock;
  fill: jest.Mock;
};

// Canvas APIをモック
beforeAll(() => {
  HTMLCanvasElement.prototype.getContext = jest.fn(() => ({
    fillStyle: '',
    fillRect: jest.fn(),
    strokeStyle: '',
    setLineDash: jest.fn(),
    lineWidth: 0,
    beginPath: jest.fn(),
    moveTo: jest.fn(),
    lineTo: jest.fn(),
    stroke: jest.fn(),
    globalAlpha: 1,
    arc: jest.fn(),
    fill: jest.fn(),
  })) as unknown as MockCanvasRenderingContext2D;
});

describe('GameCanvas Component', () => {
  test('コンポーネントが正しくレンダリングされる', () => {
    render(<GameCanvas />);

    expect(screen.getByText(/リセット/i)).toBeInTheDocument();
  });

  test('初期状態でスコアが0である', () => {
    render(<GameCanvas />);

    expect(screen.getByText(/スコア:/i)).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  test('初期状態でストレスが100%である', () => {
    render(<GameCanvas />);

    expect(screen.getByText(/ストレス:/i)).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  test('キャンバス要素が存在する', () => {
    const { container } = render(<GameCanvas />);
    const canvas = container.querySelector('canvas');

    expect(canvas).toBeInTheDocument();
    expect(canvas).toHaveAttribute('width', '800');
    expect(canvas).toHaveAttribute('height', '600');
  });

  test('リセットボタンがクリックできる', () => {
    render(<GameCanvas />);

    const resetButton = screen.getByText(/リセット/i);
    expect(resetButton).toBeInTheDocument();

    fireEvent.click(resetButton);

    // リセット後もスコアが0であることを確認
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  test('破壊数の表示が存在する', () => {
    render(<GameCanvas />);

    expect(screen.getByText(/破壊数:/i)).toBeInTheDocument();
  });

  test('説明文が表示される', () => {
    render(<GameCanvas />);

    expect(screen.getByText(/渋滞にイライラ！クリックして車両を破壊してストレスを発散しよう！/i)).toBeInTheDocument();
  });
});
