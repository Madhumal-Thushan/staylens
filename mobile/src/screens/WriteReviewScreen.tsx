import { useNavigation, useRoute } from '@react-navigation/native';
import { useState } from 'react';
import { Text } from 'react-native';
import { validateReview } from '../domain/rules';
import { Answer, FeatureKey } from '../domain/types';
import { ME, useApp } from '../state/AppState';
import { Button, Chip, Field, Row, Screen, s } from '../ui/components';
import { featureLabels } from '../ui/PlaceCard';
import { colors } from '../ui/theme';

const questions = Object.keys(featureLabels) as FeatureKey[];

export default function WriteReviewScreen() {
  const nav = useNavigation<any>();
  const { id } = useRoute<any>().params;
  const { reviews, addReview } = useApp();
  const mine = reviews.find((r) => r.userId === ME && r.placeId === id);
  const [stars, setStars] = useState(mine?.stars ?? 0);
  const [text, setText] = useState(mine?.text ?? '');
  const [answers, setAnswers] = useState(mine?.answers ?? {});
  const [error, setError] = useState<string | null>(null);

  const answer = (key: FeatureKey, value?: Answer) => setAnswers((a) => ({ ...a, [key]: value }));

  const post = () => {
    const problem = validateReview({ stars, text });
    if (problem) return setError(problem);
    addReview({ id: `${ME}-${id}`, placeId: id, userId: ME, author: 'You', stars, text: text.trim(), answers });
    nav.goBack();
  };

  return (
    <Screen>
      <Text style={s.label}>Overall rating</Text>
      <Row>{[1, 2, 3, 4, 5].map((n) => <Chip key={n} label={`${n} ${n === 1 ? 'star' : 'stars'}`} on={stars === n} onPress={() => setStars(n)} />)}</Row>
      <Field label="About your stay" value={text} onChangeText={setText} multiline placeholder="Location, room, facilities" />
      {questions.map((key) => (
        <Row key={key}>
          <Text style={[s.label, { width: '100%' }]}>{featureLabels[key]}?</Text>
          {([['Yes', 'yes'], ['No', 'no'], ['Not sure', undefined]] as const).map(([label, value]) => (
            <Chip key={label} label={label} on={answers[key] === value} onPress={() => answer(key, value)} />
          ))}
        </Row>
      ))}
      {error && <Text accessibilityRole="alert" style={[s.body, { color: colors.danger }]}>{error}</Text>}
      <Button label="Post review" onPress={post} />
    </Screen>
  );
}
