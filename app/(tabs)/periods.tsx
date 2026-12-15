import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Plus, Droplets, Wrench, Package, Trash2 } from 'lucide-react-native';
import { GlassCard, textStyles } from '@/components/GlassCard';
import { PeriodPicker } from '@/components/shared';
import { COLORS, FONT } from '@/lib/theme';
import { formatDate, formatMoney } from '@/lib/data';
import { supabase } from '@/lib/supabase';
import { useApp } from '@/lib/app-context';

const CATEGORIES = ['برق', 'تعمیر و نگهداری', 'سایر'] as const;

export default function PeriodsScreen() {
  const app = useApp();
  const [selectedPeriodId, setSelectedPeriodId] = useState<string | null>(null);
  const [periodVisible, setPeriodVisible] = useState(false);
  const [expenseVisible, setExpenseVisible] = useState(false);

  const period = app.periods.find((p) => p.id === selectedPeriodId) || app.periods[0] || null;
  const periodExpenses = app.expenses.filter((e) => e.period_id === period?.id);
  const periodPayments = app.payments.filter((p) => p.period_id === period?.id);

  return (
    <LinearGradient colors={['#dfe9e3', '#eef1f5', '#e3ecf2']} style={styles.fill}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={app.dataLoading} onRefresh={app.reload} tintColor={COLORS.primary} />}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>دوره‌ها و هزینه‌ها</Text>
          <Text style={styles.headerSub}>هر دوره (فصل یا ماه) هزینه‌های خودش را دارد.</Text>
        </View>

        <View style={styles.btnRow}>
          <TouchableOpacity style={styles.addBtn} onPress={() => setPeriodVisible(true)}>
            <Plus size={16} color={COLORS.primary} />
            <Text style={styles.addBtnText}>دوره جدید</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.addBtn, styles.addExpenseBtn]} onPress={() => setExpenseVisible(true)}>
            <Plus size={16} color="#fff" />
            <Text style={[styles.addBtnText, { color: '#fff' }]}>هزینه جدید</Text>
          </TouchableOpacity>
        </View>

        {app.periods.length === 0 ? (
          <GlassCard style={{ padding: 20, marginTop: 12 }}>
            <Text style={textStyles.body}>هنوز دوره‌ای ثبت نشده است. ابتدا یک دوره بسازید.</Text>
          </GlassCard>
        ) : (
          <PeriodPicker periods={app.periods} selectedPeriodId={period?.id || null} onSelect={setSelectedPeriodId} />
        )}

        {period ? (
          <GlassCard style={{ marginTop: 12 }}>
            <View style={{ padding: 16 }}>
              <Text style={styles.ownerName}>{period.title}</Text>
              <Text style={textStyles.caption}>
                {period.start_date ? 'از ' + formatDate(period.start_date) : ''}
                {period.end_date ? ' تا ' + formatDate(period.end_date) : ''}
              </Text>
            </View>
          </GlassCard>
        ) : null}

        <Text style={styles.sectionTitle}>هزینه‌های این دوره</Text>
        {periodExpenses.length === 0 ? (
          <GlassCard style={{ padding: 16 }}>
            <Text style={textStyles.body}>هزینه‌ای ثبت نشده است.</Text>
          </GlassCard>
        ) : (
          periodExpenses.map((e) => <ExpenseRow key={e.id} expense={e} onReload={app.reload} />)
        )}

        <Text style={styles.sectionTitle}>پرداخت‌های این دوره</Text>
        {periodPayments.length === 0 ? (
          <GlassCard style={{ padding: 16 }}>
            <Text style={textStyles.body}>پرداختی ثبت نشده است. از تب «خانه» می‌توانید پرداخت ثبت کنید.</Text>
          </GlassCard>
        ) : (
          periodPayments.map((p) => {
            const owner = app.owners.find((o) => o.id === p.owner_id);
            return (
              <GlassCard key={p.id} style={{ marginTop: 8 }}>
                <View style={{ padding: 14 }}>
                  <View style={styles.rowBetween}>
                    <View>
                      <Text style={textStyles.body}>{owner?.full_name || '—'}</Text>
                      <Text style={textStyles.caption}>
                        {formatDate(p.paid_at)} {p.description ? '— ' + p.description : ''}
                      </Text>
                    </View>
                    <Text style={[styles.balanceAmount, { color: COLORS.success }]}>{formatMoney(p.amount)}</Text>
                  </View>
                </View>
              </GlassCard>
            );
          })
        )}
        <View style={{ height: 40 }} />
      </ScrollView>

      <PeriodModal visible={periodVisible} onClose={() => setPeriodVisible(false)} />
      <ExpenseModal
        visible={expenseVisible}
        onClose={() => setExpenseVisible(false)}
        periods={app.periods}
        defaultPeriodId={period?.id || null}
      />
    </LinearGradient>
  );
}

function catIcon(category: string) {
  if (category === 'تعمیر و نگهداری') return <Wrench size={18} color={COLORS.warning} />;
  if (category === 'سایر') return <Package size={18} color={COLORS.textSecondary} />;
  return <Droplets size={18} color={COLORS.blue} />;
}

function ExpenseRow({ expense, onReload }: { expense: { id: string; title: string; category: string; amount: number; expense_date: string }; onReload: () => Promise<void> }) {
  const remove = () => {
    Alert.alert('حذف هزینه', 'این هزینه حذف شود؟', [
      { text: 'انصراف', style: 'cancel' },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: async () => {
          await supabase.from('expenses').delete().eq('id', expense.id);
          await onReload();
        },
      },
    ]);
  };
  return (
    <GlassCard style={{ marginTop: 8 }}>
      <View style={{ padding: 14 }}>
        <View style={styles.rowBetween}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
            {catIcon(expense.category)}
            <View>
              <Text style={textStyles.body}>{expense.title}</Text>
              <Text style={textStyles.caption}>
                {expense.category} — {formatDate(expense.expense_date)}
              </Text>
            </View>
          </View>
          <TouchableOpacity onPress={remove} hitSlop={8}>
            <Trash2 size={18} color={COLORS.error} />
          </TouchableOpacity>
        </View>
        <Text style={[styles.balanceAmount, { marginTop: 8 }]}>{formatMoney(expense.amount)}</Text>
      </View>
    </GlassCard>
  );
}

function PeriodModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const app = useApp();
  const [title, setTitle] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [saving, setSaving] = useState(false);

  React.useEffect(() => {
    if (visible) {
      setTitle('');
      setStart('');
      setEnd('');
    }
  }, [visible]);

  const save = async () => {
    if (!title.trim()) {
      Alert.alert('خطا', 'عنوان دوره الزامی است.');
      return;
    }
    setSaving(true);
    const { error } = await supabase.from('periods').insert({
      title: title.trim(),
      start_date: start.trim() || null,
      end_date: end.trim() || null,
    });
    setSaving(false);
    if (error) {
      Alert.alert('خطا', 'ذخیره ناموفق بود.');
      return;
    }
    onClose();
    await app.reload();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <BlurView intensity={70} tint="light" style={styles.sheet}>
          <Text style={styles.sheetTitle}>دوره جدید</Text>
          <TextInput style={styles.input} placeholder="عنوان (مثلاً تابستان ۱۴۰۴)" placeholderTextColor="#9ca3af" value={title} onChangeText={setTitle} />
          <TextInput style={styles.input} placeholder="تاریخ شروع — اختیاری (1404-04-01)" placeholderTextColor="#9ca3af" value={start} onChangeText={setStart} />
          <TextInput style={styles.input} placeholder="تاریخ پایان — اختیاری (1404-06-30)" placeholderTextColor="#9ca3af" value={end} onChangeText={setEnd} />
          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>انصراف</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={save} disabled={saving}>
              <Text style={styles.saveText}>{saving ? '...' : 'ذخیره'}</Text>
            </TouchableOpacity>
          </View>
        </BlurView>
      </View>
    </Modal>
  );
}

function ExpenseModal({
  visible,
  onClose,
  periods,
  defaultPeriodId,
}: {
  visible: boolean;
  onClose: () => void;
  periods: { id: string; title: string }[];
  defaultPeriodId: string | null;
}) {
  const app = useApp();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('برق');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [periodId, setPeriodId] = useState<string>('');
  const [saving, setSaving] = useState(false);

  React.useEffect(() => {
    if (visible) {
      setTitle('');
      setAmount('');
      setCategory('برق');
      setDate(new Date().toISOString().slice(0, 10));
      setPeriodId(defaultPeriodId || periods[0]?.id || '');
    }
  }, [visible, defaultPeriodId, periods]);

  const save = async () => {
    const num = Number(amount.replace(/[^\d]/g, ''));
    if (!title.trim() || !num || !periodId) {
      Alert.alert('خطا', 'عنوان، مبلغ و دوره الزامی است.');
      return;
    }
    setSaving(true);
    const { error } = await supabase.from('expenses').insert({
      period_id: periodId,
      title: title.trim(),
      category,
      amount: num,
      expense_date: date.trim() || new Date().toISOString().slice(0, 10),
    });
    setSaving(false);
    if (error) {
      Alert.alert('خطا', 'ذخیره ناموفق بود.');
      return;
    }
    onClose();
    await app.reload();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <BlurView intensity={70} tint="light" style={styles.sheet}>
          <Text style={styles.sheetTitle}>هزینه جدید</Text>
          <TextInput style={styles.input} placeholder="عنوان (مثلاً قبض برق تیر)" placeholderTextColor="#9ca3af" value={title} onChangeText={setTitle} />
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
            {CATEGORIES.map((c) => (
              <TouchableOpacity key={c} onPress={() => setCategory(c)} style={[styles.chip, category === c && styles.chipActive]}>
                <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput style={styles.input} placeholder="مبلغ کل (تومان)" placeholderTextColor="#9ca3af" keyboardType="number-pad" value={amount} onChangeText={setAmount} />
          <TextInput style={styles.input} placeholder="تاریخ (1404-04-15)" placeholderTextColor="#9ca3af" value={date} onChangeText={setDate} />
          <Text style={textStyles.caption}>دوره:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 8 }}>
            {periods.map((p) => (
              <TouchableOpacity key={p.id} onPress={() => setPeriodId(p.id)} style={[styles.chip, periodId === p.id && styles.chipActive]}>
                <Text style={[styles.chipText, periodId === p.id && styles.chipTextActive]}>{p.title}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>انصراف</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={save} disabled={saving}>
              <Text style={styles.saveText}>{saving ? '...' : 'ذخیره'}</Text>
            </TouchableOpacity>
          </View>
        </BlurView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scroll: { padding: 16 },
  header: { marginTop: 56, marginBottom: 8 },
  headerTitle: { fontSize: 24, fontFamily: FONT.bold, color: COLORS.text, lineHeight: 32 },
  headerSub: { fontSize: 13, fontFamily: FONT.regular, color: COLORS.textSecondary, lineHeight: 20, marginTop: 2 },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  addBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(26,122,74,0.12)',
    borderRadius: 14,
    paddingVertical: 12,
  },
  addExpenseBtn: { backgroundColor: COLORS.primary },
  addBtnText: { color: COLORS.primary, fontFamily: FONT.bold, fontSize: 14 },
  sectionTitle: { fontSize: 17, fontFamily: FONT.bold, color: COLORS.text, lineHeight: 24, marginTop: 20, marginBottom: 4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  ownerName: { fontSize: 16, fontFamily: FONT.bold, color: COLORS.text, lineHeight: 24 },
  balanceAmount: { fontSize: 15, fontFamily: FONT.bold, color: COLORS.text, lineHeight: 22 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.25)', justifyContent: 'flex-end' },
  sheet: {
    padding: 24,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
  },
  sheetTitle: { fontSize: 18, fontFamily: FONT.bold, color: COLORS.text, marginBottom: 12, lineHeight: 26 },
  input: {
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: FONT.regular,
    color: COLORS.text,
    marginBottom: 12,
    textAlign: 'right',
  },
  modalActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  cancelBtn: { flex: 1, backgroundColor: 'rgba(0,0,0,0.06)', borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  cancelText: { color: COLORS.text, fontFamily: FONT.medium, fontSize: 15 },
  saveBtn: { flex: 1, backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  saveText: { color: '#fff', fontFamily: FONT.bold, fontSize: 15 },
  chip: {
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { color: COLORS.text, fontFamily: FONT.medium, fontSize: 13 },
  chipTextActive: { color: '#fff' },
});
