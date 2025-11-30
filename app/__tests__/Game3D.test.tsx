import { render, screen } from '@testing-library/react';
import Game3D from '../components/Game3D';

// Three.js / React Three Fiber のモック
jest.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children: React.ReactNode }) => <div data-testid="canvas">{children}</div>,
  useFrame: jest.fn(),
  useThree: jest.fn(() => ({
    camera: { position: { set: jest.fn() } },
    gl: { domElement: document.createElement('canvas') },
  })),
}));

jest.mock('@react-three/drei', () => ({
  OrbitControls: () => null,
  Sky: () => null,
  Environment: () => null,
}));

jest.mock('../components/TrafficScene', () => {
  return function TrafficScene() {
    return null;
  };
});

describe('Game3D Component', () => {
  test('コンポーネントが正しくレンダリングされる', () => {
    render(<Game3D />);

    expect(screen.getByText(/リセット/i)).toBeInTheDocument();
  });

  test('初期状態でスコアが0である', () => {
    render(<Game3D />);

    expect(screen.getByText(/スコア:/i)).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  test('初期状態でストレスが100%である', () => {
    render(<Game3D />);

    expect(screen.getByText(/ストレス:/i)).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  test('Canvasが存在する', () => {
    const { container } = render(<Game3D />);
    const canvas = container.querySelector('[data-testid="canvas"]');

    expect(canvas).toBeInTheDocument();
  });

  test('リセットボタンが存在する', () => {
    render(<Game3D />);

    const resetButton = screen.getByText(/リセット/i);
    expect(resetButton).toBeInTheDocument();
  });

  test('説明文が表示される', () => {
    render(<Game3D />);

    expect(screen.getByText(/マウスドラッグで視点変更/i)).toBeInTheDocument();
  });

  test('破壊数の表示が存在する', () => {
    render(<Game3D />);

    expect(screen.getByText(/破壊数:/i)).toBeInTheDocument();
  });
});
