import { OnApplicationShutdown, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WhatsappSessionService } from './session.service';
export declare class WhatsappService implements OnModuleInit, OnApplicationShutdown {
    private readonly configService;
    private readonly sessionService;
    private readonly logger;
    private client?;
    private qrCode?;
    private ready;
    private reconnectTimer?;
    private readonly sessionPath;
    constructor(configService: ConfigService, sessionService: WhatsappSessionService);
    onModuleInit(): Promise<void>;
    onApplicationShutdown(): Promise<void>;
    private initializeClient;
    private scheduleReconnect;
    getStatus(): Promise<{
        _id?: import("mongoose").Types.ObjectId | undefined;
        $locals?: Record<string, unknown> | undefined;
        $op?: "save" | "validate" | "remove" | null | undefined;
        $where?: Record<string, unknown> | undefined;
        baseModelName?: string;
        collection?: import("mongoose").Collection<import("bson").Document> | undefined;
        db?: import("mongoose").Connection | undefined;
        errors?: import("mongoose").Error.ValidationError;
        isNew?: boolean | undefined;
        schema?: import("mongoose").Schema<any, import("mongoose").Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, {
            [x: number]: unknown;
            [x: symbol]: unknown;
            [x: string]: unknown;
        }, import("mongoose").Document<unknown, {}, {
            [x: number]: unknown;
            [x: symbol]: unknown;
            [x: string]: unknown;
        }, {
            id: string;
        }, import("mongoose").DefaultSchemaOptions> & Omit<{
            [x: number]: unknown;
            [x: symbol]: unknown;
            [x: string]: unknown;
        } & Required<{
            _id: unknown;
        }> & {
            __v: number;
        }, "id"> & {
            id: string;
        }, unknown, {
            [x: number]: {};
            [x: symbol]: {};
            [x: string]: {};
        } & Required<{
            _id: unknown;
        }> & {
            __v: number;
        }> | undefined;
        sessionKey?: string | undefined;
        status?: string | undefined;
        accountId?: string;
        accountName?: string;
        qrCode: string;
        lastError?: string;
        pairingCode?: string;
        qrUpdatedAt?: Date;
        lastReadyAt?: Date;
        lastDisconnectedAt?: Date;
        __v?: number | undefined;
        id?: string | undefined;
        ready: boolean;
    }>;
    logout(): Promise<{
        success: boolean;
    }>;
    resetSession(): Promise<{
        _id?: import("mongoose").Types.ObjectId | undefined;
        $locals?: Record<string, unknown> | undefined;
        $op?: "save" | "validate" | "remove" | null | undefined;
        $where?: Record<string, unknown> | undefined;
        baseModelName?: string;
        collection?: import("mongoose").Collection<import("bson").Document> | undefined;
        db?: import("mongoose").Connection | undefined;
        errors?: import("mongoose").Error.ValidationError;
        isNew?: boolean | undefined;
        schema?: import("mongoose").Schema<any, import("mongoose").Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, {
            [x: number]: unknown;
            [x: symbol]: unknown;
            [x: string]: unknown;
        }, import("mongoose").Document<unknown, {}, {
            [x: number]: unknown;
            [x: symbol]: unknown;
            [x: string]: unknown;
        }, {
            id: string;
        }, import("mongoose").DefaultSchemaOptions> & Omit<{
            [x: number]: unknown;
            [x: symbol]: unknown;
            [x: string]: unknown;
        } & Required<{
            _id: unknown;
        }> & {
            __v: number;
        }, "id"> & {
            id: string;
        }, unknown, {
            [x: number]: {};
            [x: symbol]: {};
            [x: string]: {};
        } & Required<{
            _id: unknown;
        }> & {
            __v: number;
        }> | undefined;
        sessionKey?: string | undefined;
        status?: string | undefined;
        accountId?: string;
        accountName?: string;
        qrCode: string;
        lastError?: string;
        pairingCode?: string;
        qrUpdatedAt?: Date;
        lastReadyAt?: Date;
        lastDisconnectedAt?: Date;
        __v?: number | undefined;
        id?: string | undefined;
        ready: boolean;
    }>;
    sendText(recipientId: string, text: string): Promise<import("whatsapp-web.js").Message>;
    requestPairingCode(phoneNumber: string): Promise<{
        pairingCode: string;
    }>;
    sendMedia(recipientId: string, filePath: string, caption?: string): Promise<import("whatsapp-web.js").Message>;
    fetchGroups(): Promise<{
        groupId: string;
        name: string;
        participantCount: number;
    }[]>;
    fetchContacts(): Promise<{
        contactId: string;
        name: string;
        phoneNumber: string;
        isBusiness: boolean;
    }[]>;
}
