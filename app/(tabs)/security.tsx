import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { KeyRound, Lock, Database, LogOut, Copy, CheckCircle2 } from 'lucide-react-native';
import { GlassCard, textStyles } from '@/components/GlassCard';
import { COLORS, FONT } from '@/lib/theme';
import { useApp } from '@/lib/app-context';
import { formatMoney } from '@/lib/data';
import { supabase } from '@/lib/supabase';

export default function SecurityScreen() {
  const app = useApp();
  const [newPass, setNewPass] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (newPass.trim().length < 4) {
      Alert.alert('خطا', 'رمز باید حداقل ۴ کاراکتر باشد.');
      return;
    }
    setSaving(true);
    await app.changePassword(newPass.trim());
    setSaving(false);
    setNewPass('');
    Alert.alert('موفق', 'رمز عبور تغییر کرد.');
  };

  const copyBackup = async () => {
    let text = `پشتیبان برنامه شالیزار — ${new Date().toLocaleString('fa-IR')}\n\n`;
    text += `— اشخاص —\n`;
    app.owners.forEach((o) => {
      text += `${o.full_name} | تلفن: ${o.phone || '-'} | زمین: ${Number(o.plot_area)} متر\n`;
    });
    text += `\n— دوره‌ها و هزینه‌ها —\n`;
    app.periods.forEach((p) => {
      text += `دوره: ${p.title}\n`;
      app.expenses
        .filter((e) => e.period_id === p.id)
        .forEach((e) => {
          text += `  هزینه: ${e.title} (${e.category}) — ${Number(e.amount)} تومان — ${e.expense_date}\n`;
        });
      app.payments
        .filter((p2) => p2.period_id === p.id)
        .forEach((p2) => {
          const o = app.owners.find((o2) => o2.id === p2.owner_id);
          text += `  پرداخت: ${o?.full_name || '?'} — ${Number(p2.amount)} تومان — ${p2.paid_at}${p2.description ? ' — ' + p2.description : ''}\n`;
        });
    });
    const Clipboard = await import('expo-clipboard');
    await Clipboard.setStringAsync(text);
    Alert.alert('پشتیبان', 'نسخه پشتیبان متنی کپی شد. آن را در جایی امن ذخیره کنید.');
  };

  return (
    <LinearGradient colors={['#dfe9e3', '#eef1f5', '#e3ecf2']} style={styles.fill}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>امنیت و پشتیبان</Text>
          <Text style={styles.headerSub}>مدیریت رمز ورود و نسخه پشتیبان داده‌ها</Text>
        </View>

        <GlassCard style={{ padding: 20, marginTop: 12 }}>
          <View style={styles.titleRow}>
            <KeyRound size={20} color={COLORS.primary} />
            <Text style={styles.cardTitle}>تغییر رمز عبور</Text>
          </View>
          <TextInput
            style={styles.input}
            placeholder="رمز عبور جدید (حداقل ۴ کاراکتر)"
            placeholderTextColor="#9ca3af"
            secureTextEntry
            value={newPass}
            onChangeText={setNewPass}
          />
          <TouchableOpacity style={styles.saveBtn} onPress={save} disabled={saving}>
            <Text style={styles.saveText}>{saving ? '...' : 'ذخیره رمز جدید'}</Text>
          </TouchableOpacity>
        </GlassCard>

        <GlassCard style={{ padding: 20, marginTop: 12 }}>
          <View style={styles.titleRow}>
            <Database size={20} color={COLORS.blue} />
            <Text style={styles.cardTitle}>پشتیبان‌گیری</Text>
          </View>
          <Text style={textStyles.caption}>
            تمام داده‌ها (اشخاص، دوره‌ها، هزینه‌ها و پرداخت‌ها) به‌صورت خودکار در پایگاه داده ابری ذخیره می‌شوند و با
            باز کردن دوباره برنامه در هر دستگاهی بازیابی می‌شوند. برای گرفتن نسخه پشتیبان متنی از کل داده‌ها، دکمه زیر
            را بزنید.
          </Text>
          <TouchableOpacity style={styles.backupBtn} onPress={copyBackup}>
            <Copy size={16} color={COLORS.blue} />
            <Text style={styles.backupText}>کپی نسخه پشتیبان</Text>
          </TouchableOpacity>
        </GlassCard>

        <GlassCard style={{ padding: 20, marginTop: 12 }}>
          <View style={styles.titleRow}>
            <CheckCircle2 size={20} color={COLORS.success} />
            <Text style={styles.cardTitle}>خلاصه کل</Text>
          </View>
          <Text style={textStyles.body}>
            {new Intl.NumberFormat('fa-IR').format(app.owners.length)} شخص — مجموع زمین:{' '}
            {new Intl.NumberFormat('fa-IR').format(app.totalArea)} متر — مجموع هزینه‌ها:{' '}
            {formatMoney(app.totalExpenses)}
          </Text>
        </GlassCard>

        <TouchableOpacity style={styles.logoutBtn} onPress={app.logout}>
          <LogOut size={18} color={COLORS.error} />
          <Text style={styles.logoutText}>خروج از برنامه</Text>
        </TouchableOpacity>
        <View style={{ height: 40 }} />
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scroll: { padding: 16 },
  header: { marginTop: 56, marginBottom: 8 },
  headerTitle: { fontSize: 24, fontFamily: FONT.bold, color: COLORS.text, lineHeight: 32 },
  headerSub: { fontSize: 13, fontFamily: FONT.regular, color: COLORS.textSecondary, lineHeight: 20, marginTop: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  cardTitle: { fontSize: 17, fontFamily: FONT.bold, color: COLORS.text, lineHeight: 24 },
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
  saveBtn: { backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  saveText: { color: '#fff', fontFamily: FONT.bold, fontSize: 15 },
  backupBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,122,255,0.1)',
    borderRadius: 14,
    paddingVertical: 12,
    marginTop: 12,
  },
  backupText: { color: COLORS.blue, fontFamily: FONT.bold, fontSize: 14 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,59,48,0.1)',
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 16,
  },
  logoutText: { color: COLORS.error, fontFamily: FONT.bold, fontSize: 15 },
});
