export default function JumpButton({
  position,
  fakeButtons,
  onJump,
}) {
  function blockKeyboardJump(event) {
    if (
      event.code === "Space" ||
      event.code === "ArrowUp"
    ) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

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
          onKeyDown={blockKeyboardJump}
          onKeyUp={blockKeyboardJump}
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
        onKeyDown={blockKeyboardJump}
        onKeyUp={blockKeyboardJump}
      >
        JUMP!
      </button>
    </>
  );
}