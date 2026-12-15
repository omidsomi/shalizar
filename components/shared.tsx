import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
  ScrollView,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Smartphone, Plus } from 'lucide-react-native';
import { GlassCard, textStyles } from './GlassCard';
import { COLORS, FONT } from '@/lib/theme';
import { formatDate, formatMoney } from '@/lib/data';
import { supabase } from '@/lib/supabase';
import type { Expense, Owner, OwnerBalance, Period } from '@/lib/types';

export function OwnerBalanceCard({ b, periodId }: { b: OwnerBalance; periodId: string }) {
  const [payVisible, setPayVisible] = useState(false);
  const owes = b.balance > 0;
  return (
    <>
      <GlassCard style={{ marginTop: 12 }}>
        <View style={{ padding: 16 }}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={styles.ownerName}>{b.owner.full_name}</Text>
              <Text style={textStyles.caption}>
                سهم: {new Intl.NumberFormat('fa-IR').format(b.owner.plot_area)} متر (
                {new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 }).format(b.sharePercent * 100)}٪)
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[styles.balanceAmount, { color: owes ? COLORS.error : COLORS.success }]}>
                {owes ? 'بدهی: ' : 'تسویه: '}
                {formatMoney(Math.abs(b.balance))}
              </Text>
              <Text style={textStyles.caption}>سهم هزینه: {formatMoney(b.totalShare)}</Text>
              <Text style={textStyles.caption}>پرداخته: {formatMoney(b.paid)}</Text>
            </View>
          </View>
          <View style={styles.actions}>
            <TouchableOpacity style={styles.primaryBtn} onPress={() => setPayVisible(true)}>
              <Plus size={16} color="#fff" />
              <Text style={styles.primaryBtnText}>ثبت پرداخت</Text>
            </TouchableOpacity>
            {b.owner.phone && b.balance > 0 && <SmsButton b={b} />}
          </View>
        </View>
      </GlassCard>
      <PaymentModal
        visible={payVisible}
        onClose={() => setPayVisible(false)}
        owner={b.owner}
        periodId={periodId}
        share={b.totalShare}
        paid={b.paid}
      />
    </>
  );
}

function SmsButton({ b }: { b: OwnerBalance }) {
  const sendSms = async () => {
    const text = `جناب ${b.owner.full_name}، سهم شما از هزینه‌های شالیزار ${formatMoney(
      b.totalShare
    )} است و تاکنون ${formatMoney(b.paid)} پرداخته‌اید. مانده بدهی: ${formatMoney(b.balance)}. لطفاً تسویه فرمایید.`;
    const url = `sms:${b.owner.phone}&body=${encodeURIComponent(text)}`;
    try {
      const Linking = await import('react-native').then((m) => m.Linking);
      await Linking.openURL(url);
    } catch {
      Alert.alert('خطا', 'ارسال پیامک در این دستگاه پشتیبانی نمی‌شود.');
    }
  };
  return (
    <TouchableOpacity style={styles.smsBtn} onPress={sendSms}>
      <Smartphone size={16} color={COLORS.blue} />
      <Text style={styles.smsBtnText}>ارسال پیامک</Text>
    </TouchableOpacity>
  );
}

export function PaymentModal({
  visible,
  onClose,
  owner,
  periodId,
  share,
  paid,
}: {
  visible: boolean;
  onClose: () => void;
  owner: Owner;
  periodId: string;
  share: number;
  paid: number;
}) {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [desc, setDesc] = useState('');
  const [saving, setSaving] = useState(false);
  const remaining = share - paid;

  useEffect(() => {
    if (visible) {
      setAmount('');
      setDesc('');
      setDate(new Date().toISOString().slice(0, 10));
    }
  }, [visible]);

  const save = async () => {
    const num = Number(amount.replace(/[^\d]/g, ''));
    if (!num || num <= 0) {
      Alert.alert('خطا', 'مبلغ را وارد کنید.');
      return;
    }
    setSaving(true);
    const { error } = await supabase.from('payments').insert({
      period_id: periodId,
      owner_id: owner.id,
      amount: num,
      paid_at: date.trim() || new Date().toISOString().slice(0, 10),
      description: desc.trim() || null,
    });
    setSaving(false);
    if (error) {
      Alert.alert('خطا', 'ثبت پرداخت ناموفق بود.');
      return;
    }
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <BlurView intensity={70} tint="light" style={styles.sheet}>
          <Text style={styles.sheetTitle}>ثبت پرداخت — {owner.full_name}</Text>
          <Text style={textStyles.caption}>
            سهم هزینه: {formatMoney(share)} — پرداخته‌شده: {formatMoney(paid)} — مانده: {formatMoney(Math.max(remaining, 0))}
          </Text>
          <TextInput
            style={styles.input}
            placeholder="مبلغ (تومان)"
            placeholderTextColor="#9ca3af"
            keyboardType="number-pad"
            value={amount}
            onChangeText={setAmount}
          />
          <TextInput
            style={styles.input}
            placeholder="تاریخ پرداخت (مثلاً 1404-03-15)"
            placeholderTextColor="#9ca3af"
            value={date}
            onChangeText={setDate}
          />
          <TextInput
            style={styles.input}
            placeholder="بابت (اختیاری، مثلاً قبض برق)"
            placeholderTextColor="#9ca3af"
            value={desc}
            onChangeText={setDesc}
          />
          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>انصراف</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={save} disabled={saving}>
              <Text style={styles.saveText}>{saving ? 'در حال ذخیره...' : 'ذخیره'}</Text>
            </TouchableOpacity>
          </View>
        </BlurView>
      </View>
    </Modal>
  );
}

export function PeriodPicker({
  periods,
  selectedPeriodId,
  onSelect,
}: {
  periods: Period[];
  selectedPeriodId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }} contentContainerStyle={{ gap: 8 }}>
      {periods.map((p) => {
        const active = p.id === selectedPeriodId;
        return (
          <TouchableOpacity key={p.id} onPress={() => onSelect(p.id)} style={[styles.chip, active && styles.chipActive]}>
            <Text style={[styles.chipText, active && styles.chipTextActive]}>{p.title}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

export function ReportModal({
  visible,
  onClose,
  period,
  balances,
  totalExpenses,
  totalArea,
  expenses,
}: {
  visible: boolean;
  onClose: () => void;
  period: Period;
  balances: OwnerBalance[];
  totalExpenses: number;
  totalArea: number;
  expenses: Expense[];
}) {
  const copyReport = async () => {
    let text = `گزارش دوره: ${period.title}\n`;
    text += `مساحت کل ثبت‌شده: ${new Intl.NumberFormat('fa-IR').format(totalArea)} متر\n`;
    text += `هزینه کل دوره: ${formatMoney(totalExpenses)}\n\n— هزینه‌ها —\n`;
    expenses.forEach((e) => {
      text += `${e.title} (${e.category}): ${formatMoney(e.amount)} — ${formatDate(e.expense_date)}\n`;
    });
    text += `\n— وضعیت اشخاص —\n`;
    balances.forEach((b) => {
      text += `${b.owner.full_name} | سهم ${new Intl.NumberFormat('fa-IR').format(b.owner.plot_area)} متر (${new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 }).format(b.sharePercent * 100)}٪) | سهم هزینه: ${formatMoney(b.totalShare)} | پرداخته: ${formatMoney(b.paid)} | مانده: ${formatMoney(b.balance)}\n`;
      b.payments.forEach((p) => {
        text += `   • پرداخت: ${formatMoney(p.amount)} — ${formatDate(p.paid_at)}${p.description ? ' — ' + p.description : ''}\n`;
      });
    });
    const Clipboard = await import('expo-clipboard');
    await Clipboard.setStringAsync(text);
    Alert.alert('گزارش', 'گزارش کامل کپی شد؛ می‌توانید آن را در پیام‌رسان یا فایل متنی بچسبانید.');
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <BlurView intensity={80} tint="light" style={[styles.sheet, { maxHeight: '85%' }]}>
          <Text style={styles.sheetTitle}>گزارش حرفه‌ای — {period.title}</Text>
          <ScrollView style={{ flexGrow: 0 }}>
            <Text style={textStyles.caption}>
              مساحت کل: {new Intl.NumberFormat('fa-IR').format(totalArea)} متر | هزینه کل: {formatMoney(totalExpenses)}
            </Text>
            {expenses.map((e) => (
              <View key={e.id} style={styles.reportRow}>
                <Text style={textStyles.body}>
                  {e.title} ({e.category}) — {formatMoney(e.amount)}
                </Text>
                <Text style={textStyles.caption}>{formatDate(e.expense_date)}</Text>
              </View>
            ))}
            <Text style={[styles.sheetTitle, { fontSize: 15, marginTop: 12 }]}>وضعیت اشخاص</Text>
            {balances.map((b) => (
              <View key={b.owner.id} style={styles.reportRow}>
                <Text style={textStyles.body}>{b.owner.full_name}</Text>
                <Text style={textStyles.caption}>
                  سهم: {formatMoney(b.totalShare)} | پرداخته: {formatMoney(b.paid)} |{' '}
                  <Text style={{ color: b.balance > 0 ? COLORS.error : COLORS.success }}>
                    مانده: {formatMoney(b.balance)}
                  </Text>
                </Text>
                {b.payments.map((p) => (
                  <Text key={p.id} style={textStyles.caption}>
                    • {formatMoney(p.amount)} — {formatDate(p.paid_at)} {p.description ? '— ' + p.description : ''}
                  </Text>
                ))}
              </View>
            ))}
          </ScrollView>
          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>بستن</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={copyReport}>
              <Text style={styles.saveText}>کپی گزارش</Text>
            </TouchableOpacity>
          </View>
        </BlurView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  ownerName: { fontSize: 16, fontFamily: FONT.bold, color: COLORS.text, lineHeight: 24 },
  balanceAmount: { fontSize: 15, fontFamily: FONT.bold, color: COLORS.text, lineHeight: 22 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 12 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  primaryBtnText: { color: '#fff', fontFamily: FONT.medium, fontSize: 13 },
  smsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,122,255,0.1)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  smsBtnText: { color: COLORS.blue, fontFamily: FONT.medium, fontSize: 13 },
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
  cancelBtn: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.06)',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelText: { color: COLORS.text, fontFamily: FONT.medium, fontSize: 15 },
  saveBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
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
  reportRow: {
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.08)',
    gap: 2,
  },
});
