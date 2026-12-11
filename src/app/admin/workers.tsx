// A-04 Workers — search, filter, suspend / reinstate (FR-62)
import { router } from 'expo-router';
import { Search, Star } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Panel, SmallButton, StatusPill, Table, Tabs, type Column } from '@/components/k/admin-ui';
import { KText } from '@/components/k/ui';
import { colors, radius, type } from '@/constants/karigar';
import { type AdminWorker, type WorkerStatus } from '@/data/admin-mock';
import { CATEGORIES, getCategory, type CategoryId } from '@/data/mock';
import { confirm } from '@/lib/dialog';
import { useAdmin } from '@/store/admin-store';

type Filter = 'All' | WorkerStatus;

export default function Workers() {
  const { workers, setWorkerStatus } = useAdmin();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('All');
  const [cat, setCat] = useState<CategoryId | 'all'>('all');

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return workers.filter(
      (w) =>
        (filter === 'All' || w.status === filter) &&
        (cat === 'all' || w.category === cat) &&
        (!t || w.name.toLowerCase().includes(t) || w.id.toLowerCase().includes(t) || w.phone.includes(t))
    );
  }, [workers, q, filter, cat]);

  const count = (f: Filter) => (f === 'All' ? workers.length : workers.filter((w) => w.status === f).length);

  const suspend = (w: AdminWorker) =>
    confirm(`Suspend ${w.name}?`, 'They will stop receiving requests until reinstated.', 'Suspend', () => setWorkerStatus(w.id, 'Suspended'), { destructive: true });
  const reinstate = (w: AdminWorker) =>
    confirm(`Reinstate ${w.name}?`, 'They will receive requests again.', 'Reinstate', () => setWorkerStatus(w.id, 'Active'));

  const columns: Column<AdminWorker>[] = [
    {
      key: 'w', label: 'Worker', width: 240, render: (w) => (
        <View style={s.row}>
          <View style={s.avatar}><KText variant="smallMedium" color={colors.primaryDark}>{w.initials}</KText></View>
          <View>
            <KText variant="smallMedium">{w.name}</KText>
            <KText variant="caption" color={colors.textMuted}>{w.id} · {w.area}</KText>
          </View>
        </View>
      ),
    },
    { key: 'c', label: 'Category', width: 130, render: (w) => <KText variant="small">{getCategory(w.category).label}</KText> },
    {
      key: 'r', label: 'Rating', width: 90, render: (w) =>
        w.rating == null ? <KText variant="small" color={colors.textMuted}>—</KText> : (
          <View style={[s.row, { gap: 4 }]}><Star size={14} color={colors.amber} fill={colors.amber} /><KText variant="smallMedium">{w.rating.toFixed(1)}</KText></View>
        ),
    },
    { key: 'j', label: 'Jobs', width: 70, align: 'right', render: (w) => <KText variant="small">{w.jobs}</KText> },
    {
      key: 't', label: 'Trust score', width: 160, render: (w) =>
        w.trust == null ? <KText variant="small" color={colors.textMuted}>Not rated</KText> : (
          <View style={s.row}>
            <View style={s.track}><View style={{ width: `${w.trust}%`, height: 6, borderRadius: 3, backgroundColor: w.trust < 60 ? colors.danger : colors.primary }} /></View>
            <KText variant="smallMedium">{w.trust}%</KText>
          </View>
        ),
    },
    { key: 's', label: 'Status', width: 110, render: (w) => <StatusPill status={w.status} /> },
    { key: 'd', label: 'Joined', width: 90, render: (w) => <KText variant="small" color={colors.textMuted}>{w.joined}</KText> },
    {
      key: 'a', label: '', width: 100, align: 'right', render: (w) =>
        w.status === 'Active' ? <SmallButton kind="danger" label="Suspend" onPress={() => suspend(w)} />
        : w.status === 'Suspended' ? <SmallButton label="Reinstate" onPress={() => reinstate(w)} />
        : <SmallButton kind="link" label="Review" onPress={() => router.push({ pathname: '/admin/verifications', params: { id: w.id } })} />,
    },
  ];

  return (
    <>
      <View style={[s.row, { flexWrap: 'wrap', gap: 12 }]}>
        <View style={s.search}>
          <Search size={18} color={colors.textMuted} />
          <TextInput value={q} onChangeText={setQ} placeholder="Search by name, ID or phone" placeholderTextColor={colors.textMuted} style={[type.small, { flex: 1, color: colors.text, padding: 0 }]} />
        </View>
        <Tabs
          items={(['All', 'Active', 'Pending', 'Suspended'] as Filter[]).map((f) => ({ id: f, label: `${f} (${count(f)})` }))}
          value={filter}
          onChange={setFilter}
        />
        <Tabs
          items={[{ id: 'all' as const, label: 'All categories' }, ...CATEGORIES.map((c) => ({ id: c.id, label: c.label }))]}
          value={cat}
          onChange={setCat}
        />
      </View>
      <Panel padded={false} style={{ gap: 0, overflow: 'hidden' }}>
        <Table columns={columns} rows={rows} rowKey={(w) => w.id} empty="No workers match your search." />
        <View style={s.footer}>
          <KText variant="small" color={colors.textMuted}>Showing {rows.length} of {workers.length} workers</KText>
        </View>
      </Panel>
    </>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  track: { width: 80, height: 6, borderRadius: 3, backgroundColor: colors.bg, overflow: 'hidden' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, width: 300, height: 40, borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12, backgroundColor: colors.surface },
  footer: { paddingHorizontal: 20, paddingVertical: 14 },
});
