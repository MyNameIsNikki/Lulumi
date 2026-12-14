import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/fields';
import { Screen, SectionTitle } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { useAppStore } from '@/store/app-store';

function listToText(values: string[]): string {
  return values.join(', ');
}

function textToList(text: string): string[] {
  return text
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function MedicalCardScreen() {
  const router = useRouter();
  const health = useAppStore((state) => state.health);
  const saveHealth = useAppStore((state) => state.saveHealth);

  const [bloodType, setBloodType] = useState(health?.bloodType ?? '');
  const [allergies, setAllergies] = useState(listToText(health?.allergies ?? []));
  const [diagnoses, setDiagnoses] = useState(listToText(health?.diagnoses ?? []));
  const [medications, setMedications] = useState(listToText(health?.medications ?? []));
  const [doctorName, setDoctorName] = useState(health?.doctorName ?? '');
  const [doctorPhone, setDoctorPhone] = useState(health?.doctorPhone ?? '');
  const [clinic, setClinic] = useState(health?.clinic ?? '');
  const [insurance, setInsurance] = useState(health?.insurance ?? '');
  const [emergencyContact, setEmergencyContact] = useState(health?.emergencyContact ?? '');
  const [emergencyPhone, setEmergencyPhone] = useState(health?.emergencyPhone ?? '');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    await saveHealth({
      bloodType: bloodType.trim() || null,
      allergies: textToList(allergies),
      diagnoses: textToList(diagnoses),
      medications: textToList(medications),
      doctorName: doctorName.trim() || null,
      doctorPhone: doctorPhone.trim() || null,
      clinic: clinic.trim() || null,
      insurance: insurance.trim() || null,
      emergencyContact: emergencyContact.trim() || null,
      emergencyPhone: emergencyPhone.trim() || null,
    });
    setSaving(false);
    router.back();
  };

  return (
    <Screen
      title="Медкарта"
      subtitle="Локально на устройстве"
      withTabBar={false}
      headerRight={<Button label="Отмена" variant="ghost" size="sm" onPress={() => router.back()} />}
    >
      <TextField
        label="Группа крови и резус"
        value={bloodType}
        onChangeText={setBloodType}
        placeholder="Например, O (I) Rh+"
      />

      <SectionTitle>Что важно знать врачу</SectionTitle>

      <TextField
        label="Аллергии"
        hint="Через запятую: белок коровьего молока, амоксициллин."
        value={allergies}
        onChangeText={setAllergies}
        placeholder="Нет"
        multiline
      />

      <TextField
        label="Диагнозы и особенности"
        hint="Через запятую."
        value={diagnoses}
        onChangeText={setDiagnoses}
        placeholder="Например, атопический дерматит"
        multiline
      />

      <TextField
        label="Постоянные лекарства"
        hint="Через запятую, с дозой если помните."
        value={medications}
        onChangeText={setMedications}
        placeholder="Например, витамин D 500 МЕ"
        multiline
      />

      <SectionTitle>Врач</SectionTitle>

      <TextField label="Имя" value={doctorName} onChangeText={setDoctorName} placeholder="Педиатр" />
      <TextField
        label="Телефон"
        value={doctorPhone}
        onChangeText={setDoctorPhone}
        placeholder="+7 ..."
        keyboardType="phone-pad"
      />
      <TextField
        label="Клиника"
        value={clinic}
        onChangeText={setClinic}
        placeholder="Название и адрес"
      />

      <SectionTitle>Страховка и экстренный контакт</SectionTitle>

      <TextField
        label="Полис / страховка"
        value={insurance}
        onChangeText={setInsurance}
        placeholder="Номер полиса"
      />
      <TextField
        label="Кому звонить в экстренном случае"
        value={emergencyContact}
        onChangeText={setEmergencyContact}
        placeholder="Имя и кем приходится"
      />
      <TextField
        label="Телефон экстренного контакта"
        value={emergencyPhone}
        onChangeText={setEmergencyPhone}
        placeholder="+7 ..."
        keyboardType="phone-pad"
      />

      <Button label="Сохранить" onPress={save} loading={saving} fullWidth />

      <Text variant="caption" color="textMuted" center>
        Эти данные видны только на этом устройстве и попадают в экспорт JSON.
      </Text>
    </Screen>
  );
}
