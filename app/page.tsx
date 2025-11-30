import Game3D from './components/Game3D';

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-black font-sans py-8">
      <main className="flex flex-col items-center gap-6 w-full max-w-7xl px-4">
        <h1 className="text-4xl font-bold text-white">
          ストレスを壊せ！3D
        </h1>
        <p className="text-gray-400 text-center max-w-lg">
          渋滞でイライラ？それなら全部壊しちゃえ！
        </p>
        <Game3D />
      </main>
    </div>
  );
}
