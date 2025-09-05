// Stubs for QA handlers
import type { ToolParams } from '../../../shared/types';
import * as framer from 'framer-plugin';

interface QaIssue {
    code: string;
    nodeId?: string;
    message: string;
    severity: 'info' | 'warning' | 'critical';
}

// Analyze the current canvas for common accessibility issues
export async function listIssues(params: any): Promise<{ issues: QaIssue[] }> {
    const nodes = (await (framer as any).getAllNodes?.()) || [];
    const issues: QaIssue[] = [];

    for (const node of nodes) {
        // Image nodes should include alt text
        if (node.type === 'ImageNode' && !node.alt) {
            issues.push({
                code: 'MISSING_ALT',
                nodeId: node.id,
                message: 'Image node is missing alt text',
                severity: 'critical',
            });
        }

        // Text nodes should not be empty
        if (node.type === 'TextNode' && (!node.text || node.text.trim() === '')) {
            issues.push({
                code: 'EMPTY_TEXT',
                nodeId: node.id,
                message: 'Text node has no content',
                severity: 'warning',
            });
        }
    }

    return { issues };
}

// Aggregate issues into a design score and category breakdown
export async function scoreDesign(params: any): Promise<{ score: number; breakdown: Record<string, number> }> {
    const { issues } = await listIssues(params);

    const breakdown: Record<string, number> = {
        a11y: 100,
        layout: 100,
        type: 100,
        imagery: 100,
        responsive: 100,
        seo: 100,
    };

    for (const issue of issues) {
        switch (issue.code) {
            case 'MISSING_ALT':
                breakdown.a11y -= 20;
                breakdown.imagery -= 20;
                break;
            case 'EMPTY_TEXT':
                breakdown.type -= 10;
                break;
            default:
                breakdown.a11y -= 5;
        }
    }

    for (const key of Object.keys(breakdown)) {
        breakdown[key] = Math.max(0, Math.min(100, breakdown[key]));
    }

    const score = Math.max(
        0,
        Math.min(
            100,
            Math.round(Object.values(breakdown).reduce((a, b) => a + b, 0) / Object.keys(breakdown).length)
        )
    );

    return { score, breakdown };
}
