const $ = id => document.getElementById(id);
const message = $("message");
const examples = [
  "URGENT: Your bank account has been locked. Verify your identity immediately at https://account-check.example/verify or access will be suspended.",
  "Congratulations! You've won a new phone. Claim your prize within 24 hours. Click here: https://gift.example/claim",
  "Hey, are we still meeting at the library at 4? I'll bring the notes from yesterday's class."
];
function reset() {
  $("count").textContent = message.value.length.toLocaleString("en-US") + " / 10,000";
  $("clear").hidden = !message.value;
  $("notice").textContent = "";
  $("empty").hidden = false;
  $("results").hidden = true;
  $("status").textContent = "Waiting";
  $("status").className = "";
}
message.oninput = reset;
function fill(value) {
  message.value = value;
  reset();
  message.focus();
}
$("clear").onclick = () => fill("");
document.querySelectorAll(".examples button").forEach((button,i) => {
  button.onclick = () => fill(examples[i]);
});
$("paste").onclick = async () => {
  try {
    const value = await navigator.clipboard.readText();
    if (!value.trim()) throw Error();
    if (value.length > message.maxLength) {
      $("notice").textContent = "Please paste a shorter excerpt of up to 10,000 characters.";
      return;
    }
    fill(value);
  } catch {
    message.focus();
    $("notice").textContent = "Use Ctrl+V, ⌘V or long-press in the box to paste.";
  }
};
$("help").onclick = () => document.querySelector("dialog").showModal();
function element(tag, content) {
  const node = document.createElement(tag);
  node.textContent = content;
  return node;
}
$("check").onclick = () => {
  if (!message.value.trim()) {
    $("notice").textContent = "Enter a message or choose an example first.";
    message.focus();
    return;
  }
  const {level,findings} = analyze(message.value);
  const advice = {
    High: "Avoid links, attachments and replies. Contact the sender using a known number or the official app.",
    Medium: "Pause before acting. Verify the request through a separate, trusted channel.",
    Low: "Few or no warning signs detected. This does not guarantee safety. Verify unexpected requests independently."
  };
  $("notice").textContent = "";
  $("empty").hidden = true;
  $("status").textContent = "Checked";
  $("status").className = "done";
  const result = $("results");
  const heading = element("h3", level + " risk");
  heading.className = level;
  result.replaceChildren(heading,element("p",advice[level]));
  for (const {title,detail} of findings) {
    const item = document.createElement("article");
    item.append(element("strong",title),element("p",detail));
    result.append(item);
  }
  result.hidden = false;
  result.focus({preventScroll:true});
  if (matchMedia("(max-width:800px)").matches) $("title").scrollIntoView({block:"start"});
};
reset();
