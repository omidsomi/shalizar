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
import { Plus, Phone, MapPin } from 'lucide-react-native';
import { GlassCard, textStyles } from '@/components/GlassCard';
import { COLORS, FONT } from '@/lib/theme';
import { formatMoney } from '@/lib/data';
import { supabase } from '@/lib/supabase';
import { useApp } from '@/lib/app-context';
import type { Owner } from '@/lib/types';

export default function OwnersScreen() {
  const app = useApp();
  const [addVisible, setAddVisible] = useState(false);
  const [editOwner, setEditOwner] = useState<Owner | null>(null);

  return (
    <LinearGradient colors={['#dfe9e3', '#eef1f5', '#e3ecf2']} style={styles.fill}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={app.dataLoading} onRefresh={app.reload} tintColor={COLORS.primary} />}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>اشخاص</Text>
          <Text style={styles.headerSub}>
            سهم هر شخص به‌صورت خودکار از تقسیم مساحت زمین او بر مجموع مساحت‌ها محاسبه می‌شود.
          </Text>
        </View>

        <TouchableOpacity style={styles.addBtn} onPress={() => setAddVisible(true)}>
          <Plus size={18} color={COLORS.primary} />
          <Text style={styles.addBtnText}>افزودن شخص جدید</Text>
        </TouchableOpacity>

        {app.owners.map((owner) => {
          const b = app.allBalances?.find?.((x) => x.owner.id === owner.id);
          return (
            <GlassCard key={owner.id} style={{ marginTop: 12 }}>
              <TouchableOpacity onPress={() => setEditOwner(owner)} style={{ padding: 16 }}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.ownerName}>{owner.full_name}</Text>
                    <View style={styles.metaRow}>
                      <MapPin size={13} color={COLORS.textSecondary} />
                      <Text style={textStyles.caption}>
                        {new Intl.NumberFormat('fa-IR').format(owner.plot_area)} متر
                      </Text>
                    </View>
                    {owner.phone ? (
                      <View style={styles.metaRow}>
                        <Phone size={13} color={COLORS.textSecondary} />
                        <Text style={textStyles.caption}>{owner.phone}</Text>
                      </View>
                    ) : null}
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    {b && b.balance > 0 ? (
                      <>
                        <Text style={[styles.balanceAmount, { color: COLORS.error }]}>{formatMoney(b.balance)}</Text>
                        <Text style={textStyles.caption}>بدهی کل</Text>
                      </>
                    ) : (
                      <Text style={[styles.balanceAmount, { color: COLORS.success }]}>تسویه‌شده</Text>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            </GlassCard>
          );
        })}
        <View style={{ height: 40 }} />
      </ScrollView>

      <OwnerModal visible={addVisible} onClose={() => setAddVisible(false)} owner={null} />
      <OwnerModal visible={!!editOwner} onClose={() => setEditOwner(null)} owner={editOwner} />
    </LinearGradient>
  );
}

function OwnerModal({ visible, onClose, owner }: { visible: boolean; onClose: () => void; owner: Owner | null }) {
  const app = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('');
  const [saving, setSaving] = useState(false);

  React.useEffect(() => {
    if (visible) {
      setName(owner?.full_name || '');
      setPhone(owner?.phone || '');
      setArea(owner ? String(Number(owner.plot_area)) : '');
    }
  }, [visible, owner]);

  const save = async () => {
    if (!name.trim() || !area) {
      Alert.alert('خطا', 'نام و مساحت زمین الزامی است.');
      return;
    }
    setSaving(true);
    const payload = { full_name: name.trim(), phone: phone.trim() || null, plot_area: Number(area) };
    const { error } = owner
      ? await supabase.from('owners').update(payload).eq('id', owner.id)
      : await supabase.from('owners').insert(payload);
    setSaving(false);
    if (error) {
      Alert.alert('خطا', 'ذخیره ناموفق بود.');
      return;
    }
    onClose();
    await app.reload();
  };

  const remove = () => {
    if (!owner) return;
    Alert.alert('حذف شخص', 'با حذف شخص، پرداخت‌های او نیز حذف می‌شود. مطمئن هستید؟', [
      { text: 'انصراف', style: 'cancel' },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: async () => {
          await supabase.from('owners').delete().eq('id', owner.id);
          onClose();
          await app.reload();
        },
      },
    ]);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <BlurView intensity={70} tint="light" style={styles.sheet}>
          <Text style={styles.sheetTitle}>{owner ? 'ویرایش شخص' : 'شخص جدید'}</Text>
          <TextInput style={styles.input} placeholder="نام و نام خانوادگی" placeholderTextColor="#9ca3af" value={name} onChangeText={setName} />
          <TextInput style={styles.input} placeholder="شماره موبایل (اختیاری)" placeholderTextColor="#9ca3af" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
          <TextInput style={styles.input} placeholder="مساحت زمین (متر مربع)" placeholderTextColor="#9ca3af" keyboardType="number-pad" value={area} onChangeText={setArea} />
          <Text style={textStyles.caption}>
            نیازی به وارد کردن مساحت کل زمین نیست؛ مجموع سهم‌ها به‌صورت خودکار محاسبه می‌شود.
          </Text>
          <View style={styles.modalActions}>
            {owner ? (
              <TouchableOpacity style={styles.deleteBtn} onPress={remove}>
                <Text style={styles.deleteText}>حذف</Text>
              </TouchableOpacity>
            ) : null}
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
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(26,122,74,0.12)',
    borderRadius: 14,
    paddingVertical: 13,
    marginTop: 8,
  },
  addBtnText: { color: COLORS.primary, fontFamily: FONT.bold, fontSize: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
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
  deleteBtn: { backgroundColor: 'rgba(255,59,48,0.12)', borderRadius: 14, paddingVertical: 14, paddingHorizontal: 20, alignItems: 'center' },
  deleteText: { color: COLORS.error, fontFamily: FONT.medium, fontSize: 15 },
});
