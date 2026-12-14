import { ACTIVITIES } from '@/content/activities';
import { ARTICLES, articleById } from '@/content/articles';
import {
  AGE_BANDS,
  activitiesForAge,
  ageBandFor,
  articleAgeLabel,
  articlesForAge,
} from '@/domain/learn';

describe('развитие: статьи и занятия', () => {
  it('каждый возраст попадает в одну из полос', () => {
    for (const band of AGE_BANDS) {
      expect(ageBandFor(band.from).id).toBe(band.id);
      expect(ageBandFor(band.to).id).toBe(band.id);
    }
  });

  it('возраст вне диапазона прижимается к краям', () => {
    expect(ageBandFor(-2).id).toBe(AGE_BANDS[0].id);
    expect(ageBandFor(60).id).toBe(AGE_BANDS[AGE_BANDS.length - 1].id);
  });

  it('для новорождённого есть первые недели и время на животе', () => {
    const articleIds = articlesForAge(0).map((article) => article.id);
    const activityIds = activitiesForAge(0).map((activity) => activity.id);
    expect(articleIds).toContain('first-weeks');
    expect(activityIds).toContain('tummy-time');
    expect(activityIds).not.toContain('color-sort');
  });

  it('для двухлетки появляются игры на сортировку', () => {
    const activityIds = activitiesForAge(24).map((activity) => activity.id);
    expect(activityIds).toContain('color-sort');
    expect(activityIds).toContain('feed-the-bear');
  });

  it('статьи имеют содержимое, занятия — шаги', () => {
    for (const article of ARTICLES) {
      expect(article.body.length).toBeGreaterThan(2);
      expect(article.summary.length).toBeGreaterThan(10);
    }
    for (const activity of ACTIVITIES) {
      expect(activity.steps.length).toBeGreaterThan(1);
      expect(activity.materials.length).toBeGreaterThan(0);
    }
  });

  it('подпись возраста берётся из диапазона статьи', () => {
    const article = articleById('three-year-crisis');
    expect(article).toBeDefined();
    expect(articleAgeLabel(article!)).toBe('24–40 мес');
  });
});
