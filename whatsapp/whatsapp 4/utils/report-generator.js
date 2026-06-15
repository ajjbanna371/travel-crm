"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildReportVariables = buildReportVariables;
function buildReportVariables(payload) {
    return {
        project_name: String(payload.projectName ?? ''),
        bug_title: String(payload.title ?? payload.bugTitle ?? ''),
        bug_status: String(payload.status ?? ''),
        severity: String(payload.severity ?? ''),
        tester_name: String(payload.testerName ?? ''),
        developer_name: String(payload.developerName ?? ''),
        report_id: String(payload.reportId ?? payload.id ?? ''),
        module_name: String(payload.moduleName ?? payload.component ?? ''),
        client_name: String(payload.clientName ?? ''),
        release_version: String(payload.releaseVersion ?? ''),
    };
}
//# sourceMappingURL=report-generator.js.map