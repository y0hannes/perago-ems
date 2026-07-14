import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import { PositionsService, PositionTreeNode } from '../positions/positions.service';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly resend: Resend;

  constructor(
    private readonly configService: ConfigService,
    private readonly positionsService: PositionsService,
  ) {
    this.resend = new Resend(this.configService.get<string>('RESEND_API_KEY'));
  }

  async sendHierarchyReport(): Promise<void> {
    const to = this.configService.get<string>('EMAIL_TO');
    const from = this.configService.get<string>('EMAIL_FROM');

    if (!to || !from) {
      this.logger.warn('EMAIL_TO or EMAIL_FROM is not configured. Skipping email.');
      return;
    }

    const tree = (await this.positionsService.findTree()) as PositionTreeNode[];
    const rows = this.flattenTree(tree, 0);
    const html = this.buildHtml(rows);

    try {
      const { data, error } = await this.resend.emails.send({
        from,
        to,
        subject: `Employee Hierarchy Report — ${new Date().toLocaleDateString()}`,
        html,
      });

      if (error) {
        this.logger.error('Failed to send hierarchy email', error);
      } else {
        this.logger.log(`Hierarchy email sent successfully (id: ${data?.id})`);
      }
    } catch (err) {
      this.logger.error('Unexpected error while sending hierarchy email', err);
    }
  }

  // Flatten the tree into rows, tracking depth for visual indentation
  private flattenTree(
    nodes: PositionTreeNode[],
    depth: number,
  ): Array<{ node: PositionTreeNode; depth: number }> {
    const rows: Array<{ node: PositionTreeNode; depth: number }> = [];
    for (const node of nodes) {
      rows.push({ node, depth });
      if (node.children.length > 0) {
        rows.push(...this.flattenTree(node.children, depth + 1));
      }
    }
    return rows;
  }

  private buildHtml(rows: Array<{ node: PositionTreeNode; depth: number }>): string {
    const tableRows = rows
      .map(({ node, depth }) => {
        const indent = depth > 0 ? `${'&nbsp;'.repeat(depth * 4)}↳ ` : '';
        return `
        <tr>
          <td style="padding:8px 12px; border:1px solid #e2e8f0;">${indent}${node.name}</td>
          <td style="padding:8px 12px; border:1px solid #e2e8f0;">${node.description}</td>
          <td style="padding:8px 12px; border:1px solid #e2e8f0; color:#64748b; font-size:12px;">${node.id}</td>
        </tr>`;
      })
      .join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Employee Hierarchy Report</title>
</head>
<body style="font-family: Arial, sans-serif; background:#f8fafc; padding:24px; color:#1e293b;">
  <h2 style="margin-bottom:4px;">Employee Hierarchy Report</h2>
  <p style="color:#64748b; margin-top:0; margin-bottom:20px;">
    Generated on ${new Date().toUTCString()}
  </p>
  <table style="border-collapse:collapse; width:100%; background:#fff; box-shadow:0 1px 3px rgba(0,0,0,0.1);">
    <thead>
      <tr style="background:#1e293b; color:#fff;">
        <th style="padding:10px 12px; text-align:left; border:1px solid #334155;">Position</th>
        <th style="padding:10px 12px; text-align:left; border:1px solid #334155;">Description</th>
        <th style="padding:10px 12px; text-align:left; border:1px solid #334155;">ID</th>
      </tr>
    </thead>
    <tbody>
      ${tableRows}
    </tbody>
  </table>
  <p style="color:#94a3b8; font-size:12px; margin-top:16px;">
    This is an automated report. Total positions: ${rows.length}
  </p>
</body>
</html>`;
  }
}
