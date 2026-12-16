import { ALL_NAV_ITEMS, NAVIGATION_SECTIONS } from '@/src/mock-data/navigation';
import type { GlobalSearchResultItem, NavItem } from '@/src/types';
import { aiIntelligenceService } from './aiIntelligenceService';
import { auditService } from './auditService';
import { dataEngineeringService } from './dataEngineeringService';
import { dataQualityService } from './dataQualityService';
import { dataSourceService } from './dataSourceService';
import { operationsStore } from './operationsStore';
import { reportService } from './reportService';

export interface SearchResultGroup {
  sectionLabel: string;
  items: NavItem[];
}

export interface GlobalSearchGroup {
  category: GlobalSearchResultItem['category'];
  items: GlobalSearchResultItem[];
}

export const searchService = {
  searchModules(query: string): SearchResultGroup[] {
    const normalized = query.trim().toLowerCase();

    if (!normalized) {
      return NAVIGATION_SECTIONS.map((section) => ({
        sectionLabel: section.label,
        items: section.items,
      }));
    }

    const matchingIds = new Set(
      ALL_NAV_ITEMS.filter(
        (item) =>
          item.label.toLowerCase().includes(normalized) ||
          item.description.toLowerCase().includes(normalized) ||
          item.path.toLowerCase().includes(normalized) ||
          item.capabilities.some((cap) => cap.toLowerCase().includes(normalized))
      ).map((item) => item.id)
    );

    return NAVIGATION_SECTIONS.map((section) => ({
      sectionLabel: section.label,
      items: section.items.filter((item) => matchingIds.has(item.id)),
    })).filter((group) => group.items.length > 0);
  },

  async searchPlatform(query: string): Promise<GlobalSearchGroup[]> {
    const q = query.trim().toLowerCase();
    if (!q) {
      return [
        {
          category: 'Navigation',
          items: ALL_NAV_ITEMS.slice(0, 8).map((n) => ({
            id: `nav-${n.id}`,
            category: 'Navigation',
            title: n.label,
            subtitle: n.description,
            path: n.path,
          })),
        },
      ];
    }

    const [
      sources,
      pipelines,
      medallionDatasets,
      qualityRules,
      aiSnap,
      reportsCatalog,
    ] = await Promise.all([
      dataSourceService.getDataSources(),
      dataEngineeringService.getPipelines(),
      dataEngineeringService.getDatasets(),
      dataQualityService.getRules(),
      aiIntelligenceService.getSnapshot(),
      reportService.getReportsCatalog(),
    ]);

    const ops = operationsStore.getState();
    const audits = auditService.getEventsSync();

    const groups: GlobalSearchGroup[] = [];

    const addGroup = (
      category: GlobalSearchResultItem['category'],
      items: GlobalSearchResultItem[]
    ) => {
      if (items.length > 0) {
        groups.push({ category, items: items.slice(0, 5) });
      }
    };

    addGroup(
      'Data Sources',
      sources
        .filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.type.toLowerCase().includes(q) ||
            (s.host ?? '').toLowerCase().includes(q)
        )
        .map((s) => ({
          id: `gs-src-${s.id}`,
          category: 'Data Sources',
          title: s.name,
          subtitle: `${s.type} · ${s.datasetCount} datasets`,
          statusLabel: s.status,
          statusVariant: s.status === 'Connected' || s.status === 'Imported' ? 'healthy' : 'warning',
          path: '/data-sources',
        }))
    );

    addGroup(
      'Datasets',
      medallionDatasets
        .filter(
          (d) =>
            d.name.toLowerCase().includes(q) ||
            d.layer.toLowerCase().includes(q) ||
            d.sourceSystem.toLowerCase().includes(q)
        )
        .map((d) => ({
          id: `gs-ds-${d.id}`,
          category: 'Datasets',
          title: d.name,
          subtitle: `${d.layer} Layer · ${d.records.toLocaleString()} records`,
          statusLabel: d.status,
          statusVariant:
            d.status === 'Active'
              ? 'healthy'
              : d.status === 'Warning' || d.status === 'Validating'
              ? 'warning'
              : 'critical',
          path: '/data-engineering',
        }))
    );

    addGroup(
      'Pipelines',
      pipelines
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.sourceSystem.toLowerCase().includes(q) ||
            p.targetLayer.toLowerCase().includes(q)
        )
        .map((p) => ({
          id: `gs-pl-${p.id}`,
          category: 'Pipelines',
          title: p.name,
          subtitle: `${p.sourceSystem} -> ${p.targetDataset}`,
          statusLabel: p.status,
          statusVariant:
            p.status === 'Active' ? 'healthy' : p.status === 'Failed' ? 'critical' : 'warning',
          path: '/data-engineering',
        }))
    );

    addGroup(
      'Quality Rules',
      qualityRules
        .filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            r.datasetName.toLowerCase().includes(q) ||
            r.ruleType.toLowerCase().includes(q)
        )
        .map((r) => ({
          id: `gs-qr-${r.id}`,
          category: 'Quality Rules',
          title: `${r.id}: ${r.name}`,
          subtitle: `${r.datasetName} · ${r.passRate}% pass`,
          statusLabel: r.lastStatus,
          statusVariant: r.lastStatus === 'Passed' ? 'healthy' : 'critical',
          path: '/data-quality',
        }))
    );

    addGroup(
      'Incidents',
      ops.incidents
        .filter(
          (i) =>
            i.id.toLowerCase().includes(q) ||
            i.title.toLowerCase().includes(q) ||
            i.relatedPipeline.toLowerCase().includes(q)
        )
        .map((i) => ({
          id: `gs-inc-${i.id}`,
          category: 'Incidents',
          title: `${i.id} — ${i.title}`,
          subtitle: `${i.severity} · Assigned to ${i.assignedTo}`,
          statusLabel: i.status,
          statusVariant:
            i.status === 'Resolved' || i.status === 'Closed'
              ? 'healthy'
              : i.severity === 'Critical'
              ? 'critical'
              : 'warning',
          path: `/incidents?incident=${encodeURIComponent(i.id)}`,
        }))
    );

    addGroup(
      'Recovery Actions',
      ops.healingRecommendations
        .filter(
          (h) =>
            h.id.toLowerCase().includes(q) ||
            h.actionName.toLowerCase().includes(q) ||
            h.incidentId.toLowerCase().includes(q)
        )
        .map((h) => ({
          id: `gs-heal-${h.id}`,
          category: 'Recovery Actions',
          title: `${h.id} — ${h.actionName}`,
          subtitle: `Incident ${h.incidentId} · ${h.expectedBenefit}`,
          statusLabel: h.status,
          statusVariant:
            h.status === 'Approved' || h.status === 'Completed'
              ? 'healthy'
              : h.status === 'Rejected'
              ? 'critical'
              : 'warning',
          path: `/recovery?incident=${encodeURIComponent(h.incidentId)}`,
        }))
    );

    addGroup(
      'Predictions',
      aiSnap.predictions
        .filter(
          (p) =>
            p.id.toLowerCase().includes(q) ||
            p.headline.toLowerCase().includes(q) ||
            p.affectedAsset.toLowerCase().includes(q)
        )
        .map((p) => ({
          id: `gs-pred-${p.id}`,
          category: 'Predictions',
          title: p.headline,
          subtitle: `${p.category} · ${p.confidencePct}% confidence`,
          statusLabel: p.status,
          statusVariant: p.riskVariant,
          path: '/ai-intelligence',
        }))
    );

    addGroup(
      'Reports',
      reportsCatalog.templates
        .filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            r.category.toLowerCase().includes(q) ||
            r.description.toLowerCase().includes(q)
        )
        .map((r) => ({
          id: `gs-rep-${r.id}`,
          category: 'Reports',
          title: r.name,
          subtitle: `${r.category} · Last: ${r.lastGeneratedDate}`,
          path: `/reports?category=${encodeURIComponent(r.id)}`,
        }))
    );

    addGroup(
      'Audit Logs',
      audits
        .filter(
          (a) =>
            a.action.toLowerCase().includes(q) ||
            a.module.toLowerCase().includes(q) ||
            a.resource.toLowerCase().includes(q) ||
            a.user.toLowerCase().includes(q)
        )
        .map((a) => ({
          id: `gs-aud-${a.id}`,
          category: 'Audit Logs',
          title: `${a.action} (${a.resource})`,
          subtitle: `${a.user} · ${a.module}`,
          statusLabel: a.status,
          statusVariant:
            a.status === 'Success'
              ? 'healthy'
              : a.status === 'Failed'
              ? 'critical'
              : 'warning',
          path: '/audit-logs',
        }))
    );

    const matchingNav = ALL_NAV_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.path.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
    addGroup(
      'Navigation',
      matchingNav.map((n) => ({
        id: `gs-nav-${n.id}`,
        category: 'Navigation',
        title: n.label,
        subtitle: n.path,
        path: n.path,
      }))
    );

    return groups;
  },
};
