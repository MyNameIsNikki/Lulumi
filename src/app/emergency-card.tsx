import { useRouter } from 'expo-router';
import { Linking, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card, EmptyState, Screen } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { formatAge } from '@/domain/datetime';
import { useTheme } from '@/hooks/use-theme';
import { route } from '@/lib/navigation';
import { useActiveChild, useAppStore } from '@/store/app-store';

function callButton(phone: string | null | undefined) {
  if (!phone) return null;
  return (
    <Button
      label={`📞 ${phone}`}
      variant="secondary"
      onPress={() => Linking.openURL(`tel:${phone.replace(/[^\d+]/g, '')}`)}
      fullWidth
    />
  );
}

export default function EmergencyCardScreen() {
  const router = useRouter();
  const theme = useTheme();
  const child = useActiveChild();
  const health = useAppStore((state) => state.health);

  if (!child) {
    return (
      <Screen title="Экстренная карточка" withTabBar={false}>
        <EmptyState icon="🩺" title="Нет данных" body="Сначала создайте профиль ребёнка." />
      </Screen>
    );
  }

  const allergies = health?.allergies ?? [];
  const diagnoses = health?.diagnoses ?? [];
  const medications = health?.medications ?? [];
  const hasAny =
    allergies.length > 0 ||
    diagnoses.length > 0 ||
    medications.length > 0 ||
    Boolean(health?.bloodType);

  return (
    <Screen
      title="Экстренная карточка"
      subtitle="Покажите врачу или скорой"
      withTabBar={false}
      headerRight={<Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} />}
    >
      <Card style={styles.card}>
        <Text style={styles.name}>{child.name}</Text>
        <Text variant="body" color="textSecondary">
          {formatAge(child.birthDate)}
        </Text>

        {health?.bloodType ? (
          <View style={[styles.row, { borderColor: theme.border }]}>
            <Text variant="small" color="textMuted">
              Группа крови
            </Text>
            <Text variant="heading">{health.bloodType}</Text>
          </View>
        ) : null}

        <View style={[styles.block, { backgroundColor: theme.backgroundElement }]}>
          <Text variant="small" color="textMuted" style={styles.eyebrow}>
            АЛЛЕРГИИ
          </Text>
          <Text variant="heading" style={{ color: allergies.length > 0 ? theme.danger : theme.text }}>
            {allergies.length > 0 ? allergies.join(', ') : 'Не указаны'}
          </Text>
        </View>

        {diagnoses.length > 0 ? (
          <View style={styles.block}>
            <Text variant="small" color="textMuted" style={styles.eyebrow}>
              ДИАГНОЗЫ
            </Text>
            <Text variant="bodyBold">{diagnoses.join(', ')}</Text>
          </View>
        ) : null}

        {medications.length > 0 ? (
          <View style={styles.block}>
            <Text variant="small" color="textMuted" style={styles.eyebrow}>
              ПОСТОЯННЫЕ ЛЕКАРСТВА
            </Text>
            <Text variant="bodyBold">{medications.join(', ')}</Text>
          </View>
        ) : null}

        {!hasAny ? (
          <Text variant="body" color="textSecondary">
            Заполните медкарту — в экстренной ситуации важно быстро увидеть аллергии и группу
            крови.
          </Text>
        ) : null}
      </Card>

      {health?.doctorPhone || health?.emergencyPhone ? (
        <View style={styles.calls}>
          {health?.doctorPhone ? (
            <>
              <Text variant="small" color="textMuted">
                Врач{health.doctorName ? ` · ${health.doctorName}` : ''}
              </Text>
              {callButton(health.doctorPhone)}
            </>
          ) : null}
          {health?.emergencyPhone ? (
            <>
              <Text variant="small" color="textMuted">
                Экстренный контакт
                {health.emergencyContact ? ` · ${health.emergencyContact}` : ''}
              </Text>
              {callButton(health.emergencyPhone)}
            </>
          ) : null}
        </View>
      ) : null}

      {health?.clinic ? (
        <Text variant="small" color="textSecondary" center>
          {health.clinic}
        </Text>
      ) : null}

      <Button
        label="Изменить данные"
        variant="ghost"
        onPress={() => router.push(route('/medical-card'))}
        fullWidth
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: Spacing.two },
  name: { fontSize: 34, fontWeight: '700' },
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingVertical: Spacing.one,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  block: { gap: Spacing.one, padding: Spacing.two, borderRadius: Radius.md },
  eyebrow: { letterSpacing: 0.6 },
  calls: { gap: Spacing.two },
});
