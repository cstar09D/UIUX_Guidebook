export type ConversationMessage = {
  id: number;
  role: "me" | "guide";
  text: string;
  state: "sent" | "pending" | "failed";
};
/** Shared text-only message renderer: input never becomes HTML. */
export function conversationNodes(
  messages: ConversationMessage[],
  busy: boolean,
  retryAttribute: string,
  classes: { me: string; guide: string },
  guideLabel = "예제 가이드",
) {
  return messages.map((message) => {
    const row = document.createElement("li");
    row.className = message.role === "me" ? classes.me : classes.guide;
    row.dataset.messageId = String(message.id);
    const author = document.createElement("small"),
      text = document.createElement("p"),
      state = document.createElement("small");
    author.textContent = message.role === "me" ? "나" : guideLabel;
    text.textContent = message.text;
    state.textContent =
      message.state === "pending"
        ? "전송 중"
        : message.state === "failed"
          ? "전송 실패"
          : "전송됨";
    row.append(author, text, state);
    if (message.state === "failed") {
      const retry = document.createElement("button");
      retry.type = "button";
      retry.textContent = "다시 전송";
      retry.setAttribute(retryAttribute, String(message.id));
      retry.disabled = busy;
      row.append(retry);
    }
    return row;
  });
}
