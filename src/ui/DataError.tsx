/** Shown instead of the game when data/game-data.json can't be used. */
export default function DataError({ message }: { message: string }) {
  return (
    <main className="app">
      <h1>The game data has a problem</h1>
      <pre className="data-error">{message}</pre>
    </main>
  );
}
