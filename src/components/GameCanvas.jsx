
export default function GameCanvas({ canvasRef }) {
  return (
    <canvas
      ref={canvasRef}
      width={1000}
      height={430}
      className="game-canvas"
    />
  );
}
