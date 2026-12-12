import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { askLabels, askPlaces } from '../domain/rules';
import { useApp } from '../state/AppState';
import { Button, Chip, Field, Row, Screen, s } from '../ui/components';
import { colors } from '../ui/theme';

const examples = ['Quiet villa with breakfast', 'Private pool and sea view', 'Clean room near the beach'];
const marks = { yes: ['✓', colors.accent], no: ['✕', colors.danger], unknown: ['?', colors.star] } as const;

export default function AskScreen() {
  const nav = useNavigation<any>();
  const { data, reviews, reported } = useApp();
  const [area, setArea] = useState('');
  const [sentence, setSentence] = useState('');
  const [asked, setAsked] = useState<{ area: string; sentence: string } | null>(null);

  const q = asked?.area.trim().toLowerCase();
  const places = data.places().filter((p) => !q || p.area.toLowerCase().includes(q));
  const result = asked && askPlaces(asked.sentence, places, reviews, reported);

  return (
    <Screen top>
      <Text style={s.h1}>Ask AI</Text>
      <Text style={s.muted}>Describe your ideal stay. This sample version matches keywords; the AI is connected later.</Text>
      <Field label="Area" value={area} onChangeText={setArea} placeholder="Any area, or e.g. Mirissa" />
      <Field label="What are you looking for?" value={sentence} onChangeText={setSentence} multiline />
      <Row>{examples.map((e) => <Chip key={e} label={e} on={sentence === e} onPress={() => setSentence(e)} />)}</Row>
      <Button label="Find my stay" onPress={() => setAsked({ area, sentence })} />

      {result && result.asks.length === 0 && (
        <Text style={s.body}>We did not recognise anything to check. Try words like pool, sea view, quiet, beach or breakfast.</Text>
      )}
      {result && result.asks.length > 0 && (
        <>
          <Text style={s.h2}>Best matches</Text>
          <Text style={s.muted}>Checked {result.checked} places with 3 or more reviews</Text>
          {result.matches.map((m) => (
            <Pressable key={m.place.id} accessibilityRole="button" accessibilityLabel={`${m.place.name}, ${m.pct}% match`} onPress={() => nav.navigate('Place', { id: m.place.id })} style={s.card}>
              <Text style={[s.body, { fontWeight: '600', fontSize: 16 }]}>{m.place.name} · {m.pct}% match</Text>
              <Text style={s.muted}>{m.place.type} · {m.place.area} · ★ {m.place.googleRating}</Text>
              {m.checks.map((c) => (
                <Text key={c.key} style={s.body}>
                  <Text style={{ color: marks[c.state][1], fontWeight: '700' }}>{marks[c.state][0]} </Text>
                  {askLabels[c.key]}: {c.state === 'unknown' ? 'not clear from reviews' : `${c.mentions} of ${m.count} reviews say ${c.state}`}
                </Text>
              ))}
            </Pressable>
          ))}
          <Text style={s.muted}>Match scores are estimates. "?" means unknown, not absent.</Text>
        </>
      )}
    </Screen>
  );
}
