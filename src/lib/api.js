// The only place the browser talks to your server.
// Returns { ok: true, already: boolean } or throws an Error with a short code.

export async function joinWaitlist(entry) {
  // Lets you design the page without a backend: VITE_API_MOCK=1 in .env.local
  if (import.meta.env.VITE_API_MOCK === "1") {
    await new Promise((r) => setTimeout(r, 700));
    return { ok: true, already: false };
  }

  let res;
  try {
    res = await fetch("/api/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entry)
    });
  } catch {
    throw new Error("network");
  }

  let data = {};
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }
  if (!res.ok) throw new Error(data.error || "request_failed");
  return data;
}

export function messageFor(code) {
  switch (code) {
    case "invalid_email":
      return "Enter a valid email, like name@example.com.";
    case "network":
      return "Could not reach the server. Check your connection and try again.";
    case "server_not_configured":
      return "Signups are not switched on yet. Please check back soon.";
    default:
      return "That did not go through. Please try again in a moment.";
  }
}
