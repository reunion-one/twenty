import { RelationType } from '@/types';
import {
  buildRelationPathFilter,
  type RelationPathHop,
} from '@/utils/filter/relation-path/buildRelationPathFilter';

const toOne = (inverseFieldName: string): RelationPathHop => ({
  inverseFieldName,
  inverseRelationType: RelationType.MANY_TO_ONE,
  inverseJoinColumnName: `${inverseFieldName}Id`,
});
const toMany = (inverseFieldName: string): RelationPathHop => ({
  inverseFieldName,
  inverseRelationType: RelationType.ONE_TO_MANY,
});

describe('buildRelationPathFilter @custom', () => {
  it.each([
    [[toOne('batch')], { batchId: { eq: 'B' } }],
    [[toMany('reports')], { reports: { id: { eq: 'B' } } }],
    [
      [toMany('reports'), toOne('fund')],
      { fund: { reports: { id: { eq: 'B' } } } },
    ],
    [[toOne('batch'), toOne('report')], { report: { batchId: { eq: 'B' } } }],
    [
      [toOne('batch'), toMany('batchReports'), toMany('reports')],
      { reports: { batchReports: { batchId: { eq: 'B' } } } },
    ],
    [
      [toOne('batch'), toMany('batchReports'), toOne('report')],
      { report: { batchReports: { batchId: { eq: 'B' } } } },
    ],
    [
      [toMany('batches'), toOne('report'), toMany('comments')],
      { comments: { report: { batches: { id: { eq: 'B' } } } } },
    ],
    [
      [
        toOne('batch'),
        toMany('batchReports'),
        toOne('report'),
        toMany('reportComments'),
      ],
      {
        reportComments: { report: { batchReports: { batchId: { eq: 'B' } } } },
      },
    ],
    [
      [toMany('companies'), toMany('opportunities')],
      { opportunities: { companies: { id: { eq: 'B' } } } },
    ],
    [
      [toOne('batch'), toMany('reports')],
      { reports: { batchId: { eq: 'B' } } },
    ],
    [
      [toOne('batch'), toOne('report'), toMany('comments')],
      { comments: { report: { batchId: { eq: 'B' } } } },
    ],
  ] as [RelationPathHop[], object][])(
    'builds the reverse filter for %j @custom',
    (hops, expected) => {
      expect(buildRelationPathFilter(hops, 'B')).toEqual(expected);
    },
  );

  it('uses per-target morph names in nested filters and innermost join columns @custom', () => {
    expect(buildRelationPathFilter([toOne('targetDemoReport')], 'R4')).toEqual({
      targetDemoReportId: { eq: 'R4' },
    });
    expect(
      buildRelationPathFilter(
        [toMany('comments'), toOne('targetDemoReport')],
        'C4',
      ),
    ).toEqual({
      targetDemoReport: { comments: { id: { eq: 'C4' } } },
    });
    expect(
      buildRelationPathFilter(
        [toOne('batch'), toMany('batchReports'), toOne('targetDemoReport')],
        'B1',
      ),
    ).toEqual({
      targetDemoReport: { batchReports: { batchId: { eq: 'B1' } } },
    });
  });

  it('rejects an empty, overlong or incomplete path @custom', () => {
    expect(() => buildRelationPathFilter([], 'B')).toThrow();
    expect(() =>
      buildRelationPathFilter(
        Array.from({ length: 5 }, () => toMany('reports')),
        'B',
      ),
    ).toThrow();
    expect(() =>
      buildRelationPathFilter(
        [
          {
            inverseFieldName: 'batch',
            inverseRelationType: RelationType.MANY_TO_ONE,
          },
        ],
        'B',
      ),
    ).toThrow();
    expect(() => buildRelationPathFilter([toOne('batch')], '')).toThrow();
  });
});
