import net from "net";
import tls from "tls";

type GmailSmtpInput = {
  host: string;
  port: number;
  username: string;
  password: string;
  fromName: string;
  fromEmail: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  body: string;
};

type SmtpResponse = {
  code: number;
  message: string;
};

export async function sendGmailSmtp(input: GmailSmtpInput) {
  const client = await SmtpClient.connect(input.host, input.port);
  try {
    await client.expect(220);
    await client.command(`EHLO ${sanitizeHost(input.host)}`, [250]);
    if (input.port !== 465) {
      await client.command("STARTTLS", [220]);
      await client.upgrade(input.host);
      await client.command(`EHLO ${sanitizeHost(input.host)}`, [250]);
    }
    await client.command("AUTH LOGIN", [334]);
    await client.command(Buffer.from(input.username).toString("base64"), [334]);
    await client.command(Buffer.from(input.password).toString("base64"), [235]);
    await client.command(`MAIL FROM:<${input.fromEmail}>`, [250]);

    const recipients = uniqueEmails([...input.to, ...(input.cc ?? []), ...(input.bcc ?? [])]);
    for (const recipient of recipients) {
      await client.command(`RCPT TO:<${recipient}>`, [250, 251]);
    }

    await client.command("DATA", [354]);
    const messageId = makeMessageId(input.fromEmail);
    await client.writeData(buildMessage(input, messageId));
    await client.command("QUIT", [221]).catch(() => undefined);
    return { messageId };
  } finally {
    client.close();
  }
}

class SmtpClient {
  private socket: net.Socket | tls.TLSSocket;
  private buffer = "";
  private responseLines: string[] = [];
  private waiters: Array<(value: SmtpResponse) => void> = [];

  private constructor(socket: net.Socket | tls.TLSSocket) {
    this.socket = socket;
    this.socket.setEncoding("utf8");
    this.socket.on("data", (chunk) => this.handleData(String(chunk)));
    this.socket.on("error", (error) => {
      const waiter = this.waiters.shift();
      if (waiter) waiter({ code: 500, message: error.message });
    });
  }

  static connect(host: string, port: number) {
    return new Promise<SmtpClient>((resolve, reject) => {
      const socket = port === 465 ? tls.connect({ host, port, servername: host }) : net.connect({ host, port });
      const readyEvent = port === 465 ? "secureConnect" : "connect";
      const onError = (error: Error) => reject(error);
      socket.once("error", onError);
      socket.once(readyEvent, () => {
        socket.off("error", onError);
        resolve(new SmtpClient(socket));
      });
    });
  }

  async upgrade(host: string) {
    this.socket.removeAllListeners("data");
    await new Promise<void>((resolve, reject) => {
      const secure = tls.connect({ socket: this.socket, servername: host });
      secure.once("secureConnect", () => {
        this.socket = secure;
        this.socket.setEncoding("utf8");
        this.socket.on("data", (chunk) => this.handleData(String(chunk)));
        resolve();
      });
      secure.once("error", reject);
    });
  }

  command(command: string, expected: number[]) {
    this.socket.write(`${command}\r\n`);
    return this.expect(expected);
  }

  writeData(message: string) {
    this.socket.write(`${message}\r\n.\r\n`);
    return this.expect([250]);
  }

  expect(expected: number | number[]) {
    const codes = Array.isArray(expected) ? expected : [expected];
    return new Promise<SmtpResponse>((resolve, reject) => {
      const handler = (response: SmtpResponse) => {
        clearTimeout(timer);
        if (codes.includes(response.code)) resolve(response);
        else reject(new Error(response.message));
      };
      const timer = setTimeout(() => {
        this.waiters = this.waiters.filter((waiter) => waiter !== handler);
        reject(new Error("SMTP server response timed out."));
      }, 30000);
      this.waiters.push(handler);
    });
  }

  close() {
    this.socket.end();
    this.socket.destroy();
  }

  private handleData(chunk: string) {
    this.buffer += chunk;
    const lines = this.buffer.split(/\r?\n/);
    this.buffer = lines.pop() ?? "";
    for (const line of lines) {
      this.responseLines.push(line);
      if (/^\d{3} /.test(line)) {
        const waiter = this.waiters.shift();
        if (!waiter) continue;
        waiter({ code: Number(line.slice(0, 3)), message: this.responseLines.join("\n") });
        this.responseLines = [];
      }
    }
  }
}

function buildMessage(input: GmailSmtpInput, messageId: string) {
  const headers = [
    `From: ${formatAddress(input.fromName, input.fromEmail)}`,
    `To: ${input.to.join(", ")}`,
    input.cc?.length ? `Cc: ${input.cc.join(", ")}` : null,
    `Subject: ${mimeWord(input.subject)}`,
    `Message-ID: ${messageId}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: 8bit"
  ].filter(Boolean);

  return `${headers.join("\r\n")}\r\n\r\n${escapeData(input.body)}`;
}

function uniqueEmails(values: string[]) {
  return [...new Set(values.map((value) => value.trim().toLowerCase()).filter(Boolean))];
}

function formatAddress(name: string, email: string) {
  return `"${name.replace(/"/g, "'")}" <${email}>`;
}

function mimeWord(value: string) {
  return /^[\x00-\x7F]*$/.test(value) ? value : `=?UTF-8?B?${Buffer.from(value).toString("base64")}?=`;
}

function escapeData(value: string) {
  return value.replace(/\r?\n/g, "\r\n").replace(/^\./gm, "..");
}

function makeMessageId(email: string) {
  const domain = email.split("@")[1] || "gmail.local";
  return `<${Date.now()}.${Math.random().toString(36).slice(2)}@${domain}>`;
}

function sanitizeHost(host: string) {
  return host.replace(/[^a-z0-9.-]/gi, "") || "localhost";
}
