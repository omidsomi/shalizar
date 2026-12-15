import React, { useMemo, useState } from 'react';
import { ScrollView, View, Text, StyleSheet, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Droplets, Users, Wallet, CheckCircle2 } from 'lucide-react-native';
import { GlassCard, textStyles } from '@/components/GlassCard';
import { OwnerBalanceCard, PeriodPicker, ReportModal } from '@/components/shared';
import { computePeriodBalances } from '@/lib/data';
import { useApp } from '@/lib/app-context';
import { COLORS, FONT } from '@/lib/theme';

export default function DashboardScreen() {
  const app = useApp();
  const [selectedPeriodId, setSelectedPeriodId] = useState<string | null>(null);
  const [reportVisible, setReportVisible] = useState(false);

  const period = app.periods.find((p) => p.id === selectedPeriodId) || app.periods[0] || null;
  const periodExpenses = useMemo(
    () => app.expenses.filter((e) => e.period_id === period?.id),
    [app.expenses, period]
  );
  const periodPayments = useMemo(
    () => app.payments.filter((p) => p.period_id === period?.id),
    [app.payments, period]
  );
  const { balances, totalArea, totalExpenses } = useMemo(
    () => computePeriodBalances(app.owners, periodExpenses, periodPayments),
    [app.owners, periodExpenses, periodPayments]
  );

  const debtors = balances.filter((b) => b.balance > 0);
  const settled = balances.filter((b) => b.balance <= 0);
  const totalDebt = debtors.reduce((s, b) => s + b.balance, 0);
  const totalPaid = periodPayments.reduce((s, p) => s + Number(p.amount), 0);

  if (app.dataLoading && app.owners.length === 0) {
    return (
      <LinearGradient colors={['#dfe9e3', '#eef1f5', '#e3ecf2']} style={styles.fill} />
    );
  }

  return (
    <LinearGradient colors={['#dfe9e3', '#eef1f5', '#e3ecf2']} style={styles.fill}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl refreshing={app.dataLoading} onRefresh={app.reload} tintColor={COLORS.primary} />
        }
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>خانه</Text>
          <Text style={styles.headerSub}>خلاصه وضعیت دوره جاری</Text>
        </View>

        {app.periods.length === 0 ? (
          <GlassCard style={{ padding: 20 }}>
            <Text style={textStyles.body}>
              هنوز دوره‌ای ثبت نشده است. از تب «دوره‌ها» یک دوره جدید بسازید و هزینه‌ها را ثبت کنید.
            </Text>
          </GlassCard>
        ) : (
          <>
            <PeriodPicker periods={app.periods} selectedPeriodId={period?.id || null} onSelect={setSelectedPeriodId} />

            <View style={styles.statsRow}>
              <GlassCard style={styles.statCard}>
                <View style={styles.statHead}>
                  <Droplets size={18} color={COLORS.blue} />
                  <Text style={textStyles.caption}>هزینه دوره</Text>
                </View>
                <Text style={styles.statValue}>{formatMoney(totalExpenses)}</Text>
              </GlassCard>
              <GlassCard style={styles.statCard}>
                <View style={styles.statHead}>
                  <Wallet size={18} color={COLORS.success} />
                  <Text style={textStyles.caption}>دریافتی</Text>
                </View>
                <Text style={styles.statValue}>{formatMoney(totalPaid)}</Text>
              </GlassCard>
            </View>
            <View style={styles.statsRow}>
              <GlassCard style={styles.statCard}>
                <View style={styles.statHead}>
                  <Users size={18} color={COLORS.error} />
                  <Text style={textStyles.caption}>مانده بدهی</Text>
                </View>
                <Text style={[styles.statValue, { color: COLORS.error }]}>{formatMoney(totalDebt)}</Text>
              </GlassCard>
              <GlassCard style={styles.statCard}>
                <View style={styles.statHead}>
                  <CheckCircle2 size={18} color={COLORS.success} />
                  <Text style={textStyles.caption}>تسویه‌شده</Text>
                </View>
                <Text style={[styles.statValue, { color: COLORS.success }]}>
                  {new Intl.NumberFormat('fa-IR').format(settled.length)} از {new Intl.NumberFormat('fa-IR').format(balances.length)}
                </Text>
              </GlassCard>
            </View>

            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>وضعیت اشخاص — {period?.title}</Text>
              <TouchableOpacity style={styles.reportBtn} onPress={() => setReportVisible(true)}>
                <Text style={styles.reportBtnText}>گزارش حرفه‌ای</Text>
              </TouchableOpacity>
            </View>

            {balances.map((b) => (
              <OwnerBalanceCard key={b.owner.id} b={b} periodId={period!.id} />
            ))}

            <ReportModal
              visible={reportVisible}
              onClose={() => setReportVisible(false)}
              period={period!}
              balances={balances}
              totalExpenses={totalExpenses}
              totalArea={totalArea}
              expenses={periodExpenses}
            />
          </>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </LinearGradient>
  );
}

import { TouchableOpacity } from 'react-native';
import { formatMoney } from '@/lib/data';

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scroll: { padding: 16 },
  header: { marginTop: 56, marginBottom: 8 },
  headerTitle: { fontSize: 24, fontFamily: FONT.bold, color: COLORS.text, lineHeight: 32 },
  headerSub: { fontSize: 13, fontFamily: FONT.regular, color: COLORS.textSecondary, lineHeight: 19, marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
  statCard: { flex: 1, padding: 16, gap: 6 },
  statHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statValue: { fontSize: 16, fontFamily: FONT.bold, color: COLORS.text, lineHeight: 24 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, marginBottom: 4 },
  sectionTitle: { fontSize: 17, fontFamily: FONT.bold, color: COLORS.text, lineHeight: 24 },
  reportBtn: {
    backgroundColor: 'rgba(26,122,74,0.12)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  reportBtnText: { color: COLORS.primary, fontFamily: FONT.medium, fontSize: 13 },
});
