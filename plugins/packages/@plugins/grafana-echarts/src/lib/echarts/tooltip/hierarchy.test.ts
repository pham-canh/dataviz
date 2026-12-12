import {
  type Field,
  type FieldConfigSource,
  FieldMatcherID,
  FieldType,
  toDataFrame,
  type ValueFormatter,
} from '@grafana/data';
import { type TopLevelFormatterParams } from 'echarts/types/dist/shared';
import { type HierarchyTooltipContext } from 'lib/echarts/tooltip/types';

import { buildHierarchyTooltipModel } from './hierarchy';

const formatValue: ValueFormatter = (value) => ({ text: `${value}` });

const valueField = (config?: Field['config']): Field =>
  toDataFrame({
    fields: [{ name: 'value', type: FieldType.number, values: [10], config }],
  }).fields[0];

const context = (fieldConfig: FieldConfigSource = { defaults: {}, overrides: [] }, field = valueField()) => ({
  formatValue,
  valueFields: [field],
  fieldConfig,
});

const asParams = (name: string): TopLevelFormatterParams =>
  ({
    name,
    data: { name, value: 10, sourceRowIndex: 0, sourceFieldIndex: 0 },
  }) as unknown as TopLevelFormatterParams;

const render = (ctx: HierarchyTooltipContext, name = 'Ops') => buildHierarchyTooltipModel(ctx)(asParams(name));

describe('buildHierarchyTooltipModel hideFrom', () => {
  it('shows the value and footer for a visible node', () => {
    const model = render(context());

    expect(model.header).toEqual({ label: 'Ops', value: '' });
    expect(model.rows.map((row) => row.label)).toEqual(['Value']);
    expect(model.source).toEqual({ field: expect.objectContaining({ name: 'value' }), rowIndex: 0 });
  });

  it('drops the content of a node whose value field has hideFrom.tooltip', () => {
    const field = valueField({ custom: { hideFrom: { tooltip: true } } });
    const model = render(context({ defaults: {}, overrides: [] }, field));

    expect(model.header).toEqual({ label: 'Ops', value: '' });
    expect(model.rows).toEqual([]);
    expect(model.source).toBeUndefined();
  });

  it('drops the content of a root named by a hideFrom.tooltip override', () => {
    const fieldConfig: FieldConfigSource = {
      defaults: {},
      overrides: [
        {
          matcher: { id: FieldMatcherID.byName, options: 'Ops' },
          properties: [{ id: 'custom.hideFrom', value: { tooltip: true } }],
        },
      ],
    };

    const model = render(context(fieldConfig));

    expect(model.rows).toEqual([]);
    expect(model.source).toBeUndefined();
  });
});
