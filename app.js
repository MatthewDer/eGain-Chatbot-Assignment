const chat = document.getElementById("chat");
const replies = document.getElementById("quickReplies");
const form = document.getElementById("inputForm");
const input = document.getElementById("userInput");

const MOCKIDS = {
  "111111": { delayed: false, msg: "In transit. ETA Dec 22." },
  "222222": { delayed: true, msg: "Delayed." },
  "ABCD1234": { delayed: false, msg: "Delivered Dec 15." },
};

let state = "INTENT";
let retries = 0;
let orderId = null;

// add message with source (user/bot)
function addMsg(text, who) {
  const div = document.createElement("div");
  div.className = `msg ${who}`;
  div.textContent = text;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
}

function bot(text) { addMsg(text, "bot"); }
function user(text) { addMsg(text, "user"); }

// create buttons for quick reply options
function setQuickReplies(options) {
  replies.innerHTML = "";
  options.forEach(({ label, value }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip";
    button.textContent = label;
    button.onclick = () => handle(value, true);
    replies.appendChild(button);
  });
}

function parseIntent(text) {
  const t = text.toLowerCase();
  if (t.includes("agent") || t.includes("human")) return "AGENT";
  if (t.includes("track") || t.includes("order") || t.includes("package")) return "TRACK";
  return "UNKNOWN";
}

function validPackageId(text) {
  return /^[A-Za-z0-9]{6,12}$/.test(text);
}

function start() {
  bot("Hi! Type 'track' to track a package, or 'agent' to talk to support.");
  setQuickReplies([
    { label: "Track a package", value: "track" },
    { label: "Agent", value: "agent" },
  ]);
}

// handle user input based on state (INTENT, COLLECT_ID, LOOKUP, RESOLUTION/END)
function handle(text) {
  const msg = (text || "").trim();
  if (!msg) {
    return;
  }
  user(msg);
  replies.innerHTML = "";   //remove quick reply buttons after use input

  if (state === "INTENT") {
    const intent = parseIntent(msg);
    if (intent === "UNKNOWN") {
      bot("I can help with tracking or connecting you to an agent. Please choose one:");
      setQuickReplies([
        { label: "Track a package", value: "track" },
        { label: "Agent", value: "agent" },
      ]);
      return;
    }
    if (intent === "AGENT") {
      bot("Connecting you to an agent (prototype).");
      state = "END";
      return;
    }
    state = "COLLECT_ID";
    bot("Please enter your order/tracking number (6–12 letters/numbers).");
    return;
  }

  if (state === "COLLECT_ID") {
    if (msg.toLowerCase().includes("agent")) {
      bot("Connecting you to an agent (prototype).");
      state = "END";
      return;
    }

    if (!validPackageId(msg)) {
      retries++;
      // if 2+ retries then offer agent/escalate
      bot(retries >= 2
        ? "Still not valid. Try again or type 'agent' to escalate."
        : "That doesn't look valid. Use 6–12 letters/numbers (e.g., A1B2C3D4).");
      return;
    }

    retries = 0;
    orderId = msg;
    state = "LOOKUP";
    bot("Thanks — looking that up…");

    const result = MOCKIDS[orderId];
    if (!result) {
      retries++;
      state = "COLLECT_ID";
      // if 2+ retries then offer agent/escalate
      bot(retries >= 2
        ? "I still can't find it. Try again or type 'agent' to escalate."
        : "I couldn't find that order. Please double-check and try again.");
      return;
    }

    // offer reship/refund/agent if delayed
    if (result.delayed) {
      state = "RESOLUTION";
      bot("Sorry — it's delayed. Choose an option:");
      setQuickReplies([
        { label: "Reship", value: "reship" },
        { label: "Refund", value: "refund" },
        { label: "Agent", value: "agent" },
      ]);
    } else {
      state = "END";
      bot(result.msg);
      bot("Done. (Prototype ends here.)");
    }
    return;
  }

  if (state === "RESOLUTION") {
    const t = msg.toLowerCase();
    if (t.includes("agent")) {
      bot("Connecting you to an agent (prototype).");
    } else if (t.includes("reship")) {
      bot("Reship request created (prototype).");
    } else if (t.includes("refund")) {
      bot("Refund request created (prototype).");
    } else {
      bot("Please choose: reship, refund, or agent.");
      setQuickReplies([
        { label: "Reship", value: "reship" },
        { label: "Refund", value: "refund" },
        { label: "Agent", value: "agent" },
      ]);
      return;
    }
    state = "END";
    bot("Done. (Prototype ends here.)");
    return;
  }

  if (state === "END") {
    bot("Prototype ended. Refresh to start over.");
  }
}

form.addEventListener("submit", (e) => {
  // prevent default to stop page from reloading
  e.preventDefault();
  const text = input.value;
  input.value = "";
  handle(text, false);
});

start();
