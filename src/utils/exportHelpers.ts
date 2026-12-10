import { generateA4ReportHtml } from '../data/guishanData';
import type { GroupId, GroupState } from '../types/project';

export function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportGroupsA4Html(
  groups: Record<GroupId, GroupState>,
  targetGroupId?: GroupId
) {
  const list = targetGroupId
    ? [groups[targetGroupId]]
    : (['group1', 'group2', 'group3', 'group4'] as GroupId[]).map((id) => groups[id]);

  const html = generateA4ReportHtml(list);
  const suffix = targetGroupId ? groups[targetGroupId].groupName : '全班四組彙整';
  downloadTextFile(
    `重返龜山島_AR建築白皮書_${suffix}.html`,
    html,
    'text/html;charset=utf-8'
  );
}

export function exportGroupsJson(
  groups: Record<GroupId, GroupState>,
  targetGroupId?: GroupId
) {
  const payload = targetGroupId ? groups[targetGroupId] : groups;
  const suffix = targetGroupId ? groups[targetGroupId].groupName : '全班四組備份';
  downloadTextFile(
    `重返龜山島_學習歷程_${suffix}.json`,
    JSON.stringify(payload, null, 2),
    'application/json;charset=utf-8'
  );
}
