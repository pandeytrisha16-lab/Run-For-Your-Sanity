
export default function JumpButton({
  position,
  fakeButtons,
  onJump,
}) {
  return (
    <>
      {fakeButtons.map((button) => (
        <button
          key={button.id}
          className="fake-jump"
          style={{
            right: `${button.right}%`,
            bottom: `${button.bottom}%`,
          }}
          onClick={() => onJump(true)}
        >
          JUMP?
        </button>
      ))}

      <button
        className="jump-button"
        style={{
          right: `${position.right}%`,
          bottom: `${position.bottom}%`,
        }}
        onClick={() => onJump(false)}
      >
        JUMP!
      </button>
    </>
  );
}
