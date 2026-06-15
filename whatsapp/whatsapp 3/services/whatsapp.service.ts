import {
  Injectable,
  Logger,
  OnApplicationShutdown,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client, LocalAuth, MessageMedia } from 'whatsapp-web.js';
import * as QRCode from 'qrcode';
import * as fs from 'fs/promises';
import { WhatsappSessionService } from './session.service';

@Injectable()
export class WhatsappService implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger(WhatsappService.name);
  private client?: Client;
  private qrCode?: string;
  private ready = false;
  private reconnectTimer?: NodeJS.Timeout;
  private readonly sessionPath: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly sessionService: WhatsappSessionService,
  ) {
    this.sessionPath =
      this.configService.get<string>('WHATSAPP_SESSION_PATH') ??
      '.wwebjs_auth';
  }

  async onModuleInit() {
    if (this.configService.get<string>('WHATSAPP_ENABLED', 'true') === 'false') {
      await this.sessionService.updateSession({ status: 'disconnected' });
      return;
    }
    void this.initializeClient();
  }

  async onApplicationShutdown() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    await this.client?.destroy();
  }

  private async initializeClient() {
    await this.sessionService.updateSession({
      status: 'initializing',
      lastError: undefined,
    });
    this.client = new Client({
      authStrategy: new LocalAuth({
        dataPath: this.sessionPath,
      }),
      deviceName: 'QC Portal',
      browserName: 'Chrome',
      puppeteer: {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
        ],
      },
    });

    this.client.on('qr', async (qr) => {
      if (!qr || qr.startsWith('undefined,')) {
        this.logger.warn('Ignored malformed WhatsApp QR payload');
        return;
      }
      this.qrCode = await QRCode.toDataURL(qr);
      this.ready = false;
      await this.sessionService.updateSession({
        status: 'qr',
        qrCode: this.qrCode,
        qrUpdatedAt: new Date(),
        lastError: undefined,
        pairingCode: undefined,
      });
    });

    this.client.on('code', async (code) => {
      await this.sessionService.updateSession({
        status: 'qr',
        pairingCode: code,
        lastError: undefined,
      });
    });

    this.client.on('authenticated', async () => {
      await this.sessionService.updateSession({ status: 'authenticated' });
    });

    this.client.on('ready', async () => {
      this.ready = true;
      this.qrCode = undefined;
      const info = this.client?.info;
      await this.sessionService.updateSession({
        status: 'ready',
        qrCode: undefined,
        pairingCode: undefined,
        accountId: info?.wid?._serialized,
        accountName: info?.pushname,
        lastReadyAt: new Date(),
        lastError: undefined,
      });
    });

    this.client.on('auth_failure', async (message) => {
      this.logger.error(`WhatsApp auth failure: ${message}`);
      this.ready = false;
      await this.sessionService.updateSession({ status: 'auth_failure' });
    });

    this.client.on('disconnected', async (reason) => {
      this.logger.warn(`WhatsApp disconnected: ${reason}`);
      this.ready = false;
      await this.sessionService.updateSession({
        status: 'disconnected',
        lastDisconnectedAt: new Date(),
      });
      this.scheduleReconnect();
    });

    try {
      await this.client.initialize();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'WhatsApp initialization failed';
      this.logger.error(message);
      this.ready = false;
      await this.sessionService.updateSession({
        status: 'disconnected',
        lastError: message,
      });
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) return;
    this.reconnectTimer = setTimeout(async () => {
      this.reconnectTimer = undefined;
      try {
        await this.client?.destroy();
        await this.initializeClient();
      } catch (error) {
        this.logger.error('WhatsApp reconnect failed', error as Error);
        this.scheduleReconnect();
      }
    }, 15000);
  }

  async getStatus() {
    const persisted = await this.sessionService.getSession();
    return {
      ready: this.ready,
      qrCode: this.qrCode ?? persisted?.qrCode,
      ...persisted,
    };
  }

  async logout() {
    await this.client?.logout();
    this.ready = false;
    this.qrCode = undefined;
    await this.sessionService.updateSession({
      status: 'disconnected',
      qrCode: undefined,
      pairingCode: undefined,
      accountId: undefined,
      accountName: undefined,
    });
    return { success: true };
  }

  async resetSession() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = undefined;
    }
    await this.client?.destroy().catch(() => undefined);
    this.client = undefined;
    this.ready = false;
    this.qrCode = undefined;
    await fs.rm(this.sessionPath, { recursive: true, force: true });
    await this.sessionService.updateSession({
      status: 'disconnected',
      qrCode: undefined,
      pairingCode: undefined,
      accountId: undefined,
      accountName: undefined,
      lastError: undefined,
    });
    await this.initializeClient();
    return this.getStatus();
  }

  async sendText(recipientId: string, text: string) {
    if (!this.client || !this.ready) {
      throw new Error('WhatsApp client is not ready');
    }
    return this.client.sendMessage(recipientId, text);
  }

  async requestPairingCode(phoneNumber: string) {
    if (!this.client || this.ready) {
      throw new Error('WhatsApp client is not ready for pairing');
    }
    const code = await this.client.requestPairingCode(phoneNumber);
    await this.sessionService.updateSession({
      pairingCode: code,
      lastError: undefined,
    });
    return { pairingCode: code };
  }

  async sendMedia(recipientId: string, filePath: string, caption?: string) {
    if (!this.client || !this.ready) {
      throw new Error('WhatsApp client is not ready');
    }
    const media = MessageMedia.fromFilePath(filePath);
    return this.client.sendMessage(recipientId, media, { caption });
  }

  async fetchGroups() {
    if (!this.client || !this.ready) return [];
    const chats = await this.client.getChats();
    return chats
      .filter((chat) => chat.isGroup)
      .map((chat) => ({
        groupId: chat.id._serialized,
        name: chat.name,
        participantCount:
          'participants' in chat && Array.isArray(chat.participants)
            ? chat.participants.length
            : 0,
      }));
  }

  async fetchContacts() {
    if (!this.client || !this.ready) return [];
    const contacts = await this.client.getContacts();
    return contacts.map((contact) => ({
      contactId: contact.id._serialized,
      name: contact.pushname || contact.name || contact.number || 'Unknown',
      phoneNumber: contact.number,
      isBusiness: Boolean(contact.isBusiness),
    }));
  }
}
