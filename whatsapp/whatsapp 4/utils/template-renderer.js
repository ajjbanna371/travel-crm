"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_WHATSAPP_VARIABLES = void 0;
exports.renderTemplate = renderTemplate;
exports.extractVariables = extractVariables;
exports.DEFAULT_WHATSAPP_VARIABLES = [
    'group_name',
    'contact_name',
    'date',
    'time',
    'campaign_name',
    'project_name',
    'bug_title',
    'bug_status',
    'severity',
    'tester_name',
    'developer_name',
    'report_id',
    'module_name',
    'client_name',
    'release_version',
];
function renderTemplate(input, variables) {
    return input.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (_, key) => {
        const value = variables[key];
        return value === undefined || value === null ? '' : String(value);
    });
}
function extractVariables(input) {
    return Array.from(new Set([...input.matchAll(/\{\{\s*([\w.-]+)\s*\}\}/g)].map((match) => match[1])));
}
//# sourceMappingURL=template-renderer.js.map