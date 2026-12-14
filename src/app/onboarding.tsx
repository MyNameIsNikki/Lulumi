import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { DateInput } from '@/components/date-input';
import { Button } from '@/components/ui/button';
import { Chip, Field, TextField } from '@/components/ui/fields';
import { Card, Screen } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import type { Sex } from '@/db/types';
import { route } from '@/lib/navigation';
import { useAppStore } from '@/store/app-store';

export default function OnboardingScreen() {
  const router = useRouter();
  const addChild = useAppStore((state) => state.addChild);

  const [name, setName] = useState('');
  const [sex, setSex] = useState<Sex>('female');
  const [birthDate, setBirthDate] = useState<string | null>(null);
  const [gestational, setGestational] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const weeks = gestational.trim() === '' ? null : Number(gestational);
  const weeksValid = weeks === null || (weeks >= 22 && weeks <= 43);

  const canSubmit = name.trim().length > 0 && birthDate !== null && weeksValid && !saving;

  const submit = async () => {
    if (!canSubmit || !birthDate) return;
    setSaving(true);
    setError(null);
    try {
      await addChild({
        name: name.trim(),
        sex,
        birthDate,
        gestationalWeeks: weeks,
      });
      router.replace(route('/today'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить профиль');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.flex}
    >
      <Screen withTabBar={false} scroll>
        <View style={styles.hero}>
          <Text style={styles.logo}>🌱</Text>
          <Text variant="hero">Lulumi</Text>
          <Text variant="body" color="textSecondary" center>
            Спокойный дневник малыша: кормления, сон и всё, что хочется запомнить.
          </Text>
        </View>

        <Card>
          <Field label="Как зовут малыша">
            <TextField
              value={name}
              onChangeText={setName}
              placeholder="Имя"
              autoCapitalize="words"
              autoFocus
              returnKeyType="done"
            />
          </Field>

          <Field label="Пол">
            <View style={styles.chips}>
              <Chip label="Девочка" selected={sex === 'female'} onPress={() => setSex('female')} />
              <Chip label="Мальчик" selected={sex === 'male'} onPress={() => setSex('male')} />
            </View>
          </Field>

          <Field label="Дата рождения" hint="Нужна, чтобы подсказки и графики роста попадали в возраст">
            <DateInput value={birthDate} onChange={setBirthDate} />
          </Field>

          <Field
            label="Недели гестации (необязательно)"
            hint="Если малыш родился раньше 37 недель, подсказки будут учитывать поправку"
          >
            <TextField
              value={gestational}
              onChangeText={(text) => setGestational(text.replace(/\D/g, '').slice(0, 2))}
              placeholder="Например, 38"
              keyboardType="number-pad"
              maxLength={2}
            />
          </Field>

          {!weeksValid ? (
            <Text variant="small" color="danger">
              Недели гестации — от 22 до 43.
            </Text>
          ) : null}
          {error ? (
            <Text variant="small" color="danger">
              {error}
            </Text>
          ) : null}

          <Button
            label="Начать"
            onPress={submit}
            disabled={!canSubmit}
            loading={saving}
            fullWidth
          />
        </Card>

        <Text variant="caption" color="textMuted" center>
          Данные хранятся только на этом устройстве. Приложение не заменяет врача.
        </Text>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingTop: Spacing.six,
    paddingBottom: Spacing.three,
  },
  logo: { fontSize: 44 },
  chips: { flexDirection: 'row', gap: Spacing.two },
  errorBanner: {
    borderRadius: Radius.sm,
  },
});
