import { emptyPersisted, loadState, upsertReview } from '../src/state/AppState';
import { Review } from '../src/domain/types';

describe('loadState', () => {
  it('falls back to defaults on damaged or wrong-shaped data', () => {
    expect(loadState(null)).toEqual(emptyPersisted);
    expect(loadState('{not json')).toEqual(emptyPersisted);
    expect(loadState('[1,2]')).toEqual(emptyPersisted);
    expect(loadState('{"saved":"misty","reviews":{},"reported":[1]}')).toEqual(emptyPersisted);
    expect(loadState('{"reviews":[null,{"id":"x"}]}')).toEqual(emptyPersisted);
  });
  it('keeps good data', () => {
    expect(loadState('{"saved":["misty"]}').saved).toEqual(['misty']);
  });
});

describe('upsertReview', () => {
  const r = (userId: string, placeId: string, text: string): Review => ({
    id: `${userId}-${placeId}`, userId, placeId, author: 'You', stars: 4, text, answers: {},
  });
  it('keeps one review per user per place', () => {
    const list = upsertReview(upsertReview([r('me', 'b', 'other')], r('me', 'a', 'first')), r('me', 'a', 'second'));
    expect(list.map((x) => x.text)).toEqual(['other', 'second']);
  });
});
