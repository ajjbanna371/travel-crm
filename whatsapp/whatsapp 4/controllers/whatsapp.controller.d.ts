import { WhatsappService } from '../services/whatsapp.service';
import { WhatsappQueueService } from '../services/queue.service';
import { RequestPairingCodeDto } from '../dto/request-pairing-code.dto';
export declare class WhatsappController {
    private readonly whatsappService;
    private readonly queueService;
    constructor(whatsappService: WhatsappService, queueService: WhatsappQueueService);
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
    getQr(): Promise<{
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
    requestPairingCode(dto: RequestPairingCodeDto): Promise<{
        pairingCode: string;
    }>;
    queueStatus(): {
        pending: number;
        processing: boolean;
        paused: boolean;
        pausedReason: string | undefined;
        recentFailures: number;
        nextAllowedAt: string | undefined;
        safety: {
            riskProfile: "conservative" | "balanced" | "spread-24h" | "aggressive";
            maxPerMinute: number;
            maxPerHour: number;
            maxPerDay: number;
            groupCooldownSeconds: number;
            minDelaySeconds: number;
            maxDelaySeconds: number;
            failurePauseThreshold: number;
            sentLastMinute: number;
            sentLastHour: number;
            sentLastDay: number;
        };
    };
    pauseQueue(): {
        pending: number;
        processing: boolean;
        paused: boolean;
        pausedReason: string | undefined;
        recentFailures: number;
        nextAllowedAt: string | undefined;
        safety: {
            riskProfile: "conservative" | "balanced" | "spread-24h" | "aggressive";
            maxPerMinute: number;
            maxPerHour: number;
            maxPerDay: number;
            groupCooldownSeconds: number;
            minDelaySeconds: number;
            maxDelaySeconds: number;
            failurePauseThreshold: number;
            sentLastMinute: number;
            sentLastHour: number;
            sentLastDay: number;
        };
    };
    resumeQueue(): {
        pending: number;
        processing: boolean;
        paused: boolean;
        pausedReason: string | undefined;
        recentFailures: number;
        nextAllowedAt: string | undefined;
        safety: {
            riskProfile: "conservative" | "balanced" | "spread-24h" | "aggressive";
            maxPerMinute: number;
            maxPerHour: number;
            maxPerDay: number;
            groupCooldownSeconds: number;
            minDelaySeconds: number;
            maxDelaySeconds: number;
            failurePauseThreshold: number;
            sentLastMinute: number;
            sentLastHour: number;
            sentLastDay: number;
        };
    };
}
