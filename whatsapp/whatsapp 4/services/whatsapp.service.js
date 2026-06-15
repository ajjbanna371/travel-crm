"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var WhatsappService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsappService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const whatsapp_web_js_1 = require("whatsapp-web.js");
const QRCode = __importStar(require("qrcode"));
const fs = __importStar(require("fs/promises"));
const session_service_1 = require("./session.service");
let WhatsappService = WhatsappService_1 = class WhatsappService {
    configService;
    sessionService;
    logger = new common_1.Logger(WhatsappService_1.name);
    client;
    qrCode;
    ready = false;
    reconnectTimer;
    sessionPath;
    constructor(configService, sessionService) {
        this.configService = configService;
        this.sessionService = sessionService;
        this.sessionPath =
            this.configService.get('WHATSAPP_SESSION_PATH') ??
                '.wwebjs_auth';
    }
    async onModuleInit() {
        if (this.configService.get('WHATSAPP_ENABLED', 'true') === 'false') {
            await this.sessionService.updateSession({ status: 'disconnected' });
            return;
        }
        void this.initializeClient();
    }
    async onApplicationShutdown() {
        if (this.reconnectTimer)
            clearTimeout(this.reconnectTimer);
        await this.client?.destroy();
    }
    async initializeClient() {
        await this.sessionService.updateSession({
            status: 'initializing',
            lastError: undefined,
        });
        this.client = new whatsapp_web_js_1.Client({
            authStrategy: new whatsapp_web_js_1.LocalAuth({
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
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'WhatsApp initialization failed';
            this.logger.error(message);
            this.ready = false;
            await this.sessionService.updateSession({
                status: 'disconnected',
                lastError: message,
            });
            this.scheduleReconnect();
        }
    }
    scheduleReconnect() {
        if (this.reconnectTimer)
            return;
        this.reconnectTimer = setTimeout(async () => {
            this.reconnectTimer = undefined;
            try {
                await this.client?.destroy();
                await this.initializeClient();
            }
            catch (error) {
                this.logger.error('WhatsApp reconnect failed', error);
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
    async sendText(recipientId, text) {
        if (!this.client || !this.ready) {
            throw new Error('WhatsApp client is not ready');
        }
        return this.client.sendMessage(recipientId, text);
    }
    async requestPairingCode(phoneNumber) {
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
    async sendMedia(recipientId, filePath, caption) {
        if (!this.client || !this.ready) {
            throw new Error('WhatsApp client is not ready');
        }
        const media = whatsapp_web_js_1.MessageMedia.fromFilePath(filePath);
        return this.client.sendMessage(recipientId, media, { caption });
    }
    async fetchGroups() {
        if (!this.client || !this.ready)
            return [];
        const chats = await this.client.getChats();
        return chats
            .filter((chat) => chat.isGroup)
            .map((chat) => ({
            groupId: chat.id._serialized,
            name: chat.name,
            participantCount: 'participants' in chat && Array.isArray(chat.participants)
                ? chat.participants.length
                : 0,
        }));
    }
    async fetchContacts() {
        if (!this.client || !this.ready)
            return [];
        const contacts = await this.client.getContacts();
        return contacts.map((contact) => ({
            contactId: contact.id._serialized,
            name: contact.pushname || contact.name || contact.number || 'Unknown',
            phoneNumber: contact.number,
            isBusiness: Boolean(contact.isBusiness),
        }));
    }
};
exports.WhatsappService = WhatsappService;
exports.WhatsappService = WhatsappService = WhatsappService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        session_service_1.WhatsappSessionService])
], WhatsappService);
//# sourceMappingURL=whatsapp.service.js.map