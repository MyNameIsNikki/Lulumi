import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { toDateOnly } from '@/domain/datetime';

import { TextField } from './ui/fields';
import { Text } from './ui/text';

interface DateInputProps {
  /** YYYY-MM-DD или null. */
  value: string | null;
  onChange: (value: string | null) => void;
}

/**
 * Дата тремя полями: дд / мм / гггг.
 *
 * Нативная дата-пикер на Android открывается модалкой и часто «прыгает» между
 * полями; для даты рождения достаточно трёх крупных цифровых полей.
 */
export function DateInput({ value, onChange }: DateInputProps) {
  const initial = value ? value.split('-') : null;
  const [day, setDay] = useState(initial ? String(Number(initial[2])) : '');
  const [month, setMonth] = useState(initial ? String(Number(initial[1])) : '');
  const [year, setYear] = useState(initial ? initial[0] : '');

  const update = (nextDay: string, nextMonth: string, nextYear: string) => {
    setDay(nextDay);
    setMonth(nextMonth);
    setYear(nextYear);

    const d = Number(nextDay);
    const m = Number(nextMonth);
    const y = Number(nextYear);

    const valid =
      d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1990 && y <= new Date().getFullYear();

    if (valid) {
      const date = new Date(y, m - 1, d);
      // Проверяем, что дата не «переехала» (например, 31 февраля).
      if (date.getDate() === d && date.getMonth() === m - 1) {
        onChange(toDateOnly(date));
        return;
      }
    }

    onChange(null);
  };

  return (
    <View style={styles.row}>
      <View style={styles.day}>
        <TextField
          value={day}
          onChangeText={(text) => update(text.replace(/\D/g, '').slice(0, 2), month, year)}
          placeholder="ДД"
          keyboardType="number-pad"
          maxLength={2}
          accessibilityLabel="День рождения"
          style={styles.center}
        />
      </View>
      <Text variant="body" color="textMuted">
        /
      </Text>
      <View style={styles.month}>
        <TextField
          value={month}
          onChangeText={(text) => update(day, text.replace(/\D/g, '').slice(0, 2), year)}
          placeholder="ММ"
          keyboardType="number-pad"
          maxLength={2}
          accessibilityLabel="Месяц рождения"
          style={styles.center}
        />
      </View>
      <Text variant="body" color="textMuted">
        /
      </Text>
      <View style={styles.year}>
        <TextField
          value={year}
          onChangeText={(text) => update(day, month, text.replace(/\D/g, '').slice(0, 4))}
          placeholder="ГГГГ"
          keyboardType="number-pad"
          maxLength={4}
          accessibilityLabel="Год рождения"
          style={styles.center}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  day: { width: 72 },
  month: { width: 72 },
  year: { width: 104 },
  center: { textAlign: 'center' },
});
