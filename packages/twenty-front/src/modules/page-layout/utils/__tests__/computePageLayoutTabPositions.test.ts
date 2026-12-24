import { computePageLayoutTabPositions } from '@/page-layout/utils/computePageLayoutTabPositions';
import { FieldMetadataType, RelationType } from 'twenty-shared/types';

const fields = [
  {
    name: 'status',
    universalIdentifier: 'status-id',
    type: FieldMetadataType.TEXT,
  },
  {
    name: 'amount',
    universalIdentifier: 'amount-id',
    type: FieldMetadataType.NUMBER,
  },
  {
    name: 'company',
    universalIdentifier: 'company-id',
    type: FieldMetadataType.RELATION,
    relationType: RelationType.MANY_TO_ONE,
    relationTargetFields: [
      {
        name: 'name',
        universalIdentifier: 'name-id',
        type: FieldMetadataType.TEXT,
      },
    ],
  },
];

const compute = (
  positionFormula: string,
  record: Record<string, unknown> = {},
  roleUniversalIdentifier: string | null = null,
) =>
  computePageLayoutTabPositions({
    tabs: [{ id: 'tab', positionFormula }],
    record,
    fields,
    device: 'MOBILE',
    roleUniversalIdentifier,
    now: '2026-12-24T00:00:00Z',
  }).get('tab');

describe('computePageLayoutTabPositions', () => {
  it.each([
    ['CLOSED', 5],
    ['OPEN', 50],
  ])('@custom evaluates the branch for a %s record', (status, position) => {
    expect(compute('if(status == "CLOSED", 5, 50)', { status })).toBe(position);
  });

  it('@custom skips a role-hidden field in a != comparison', () => {
    expect(compute('if(status != "OPEN", 5, 50)')).toBeUndefined();
  });

  it('@custom skips an unloaded related field in a != comparison', () => {
    expect(
      compute('if(company.name != "Acme", 5, 50)', {
        company: { id: 'company' },
      }),
    ).toBeUndefined();
  });

  it('@custom treats a null relation as an empty value', () => {
    expect(
      compute('if(company.name != "Acme", 5, 50)', { company: null }),
    ).toBe(5);
  });

  it('@custom skips an empty number result', () => {
    expect(compute('amount', { amount: null })).toBeUndefined();
  });

  it('@custom skips unknown fields', () => {
    expect(
      compute('if(unknown != "OPEN", 5, 50)', { unknown: 'CLOSED' }),
    ).toBeUndefined();
  });

  it('@custom skips previous fields', () => {
    expect(
      compute('if(previous.status != "OPEN", 5, 50)', {
        previous: { status: 'CLOSED' },
      }),
    ).toBeUndefined();
  });

  it('@custom reads currentDevice', () => {
    expect(compute('if(currentDevice == "MOBILE", 5, 50)')).toBe(5);
  });

  it('@custom reads currentRole', () => {
    expect(compute('if(currentRole == "role-id", 5, 50)', {}, 'role-id')).toBe(
      5,
    );
  });
});
