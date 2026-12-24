import { roomWords } from "@/lib/roomCode";

export default function RoomWords({ code }: { code: string }) {
  const words = roomWords(code);
  if (!words.length) return null;
  return (
    <span className="roomWords">
      <span className="sr">Gợi nhớ mã phòng</span>
      {words.map((word, i) => (
        <span className="cue" key={word}>
          {i > 0 && (
            <span className="separator" aria-hidden>
              ·
            </span>
          )}
          <b>{word[0]}</b>
          {word.slice(1)}
        </span>
      ))}
    </span>
  );
}
