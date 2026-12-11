import type { TextRun } from '@/lib/forms/render-model';

import {
  type Box,
  type FormLayout,
  type LayoutField,
  layoutFonts,
  type StaticElement,
} from '@/lib/forms/layout';
import { renderStyle } from '@/lib/forms/render-style';
import { cn } from '@/lib/utils';

// Draws any payment-order layout as one inline SVG. Every coordinate comes from
// the layout file; every value comes from the render model.

type FormSheetProps = {
  // On screen: the field being edited, and the ones a click can jump to.
  activeField?: null | string;
  ariaLabel: string;
  className?: string;
  editableFields?: ReadonlySet<string>;
  layout: FormLayout;
  runs: readonly TextRun[];
  warningFields?: ReadonlySet<string>;
};

const Rect = ({
  box,
  color = renderStyle.color,
  dashed,
  stroke = renderStyle.stroke,
}: {
  box: Box;
  color?: string;
  dashed?: boolean;
  stroke?: number;
}) => (
  <rect
    className={color === renderStyle.color ? 'sheet-line' : 'sheet-line-soft'}
    fill="none"
    height={box[3] - box[1]}
    stroke={color}
    strokeDasharray={dashed ? '4 4' : undefined}
    strokeWidth={stroke}
    width={box[2] - box[0]}
    x={box[0]}
    y={box[1]}
  />
);

// One outer rect plus inner dividers, so shared borders are drawn once.
const Cells = ({ box, cells }: { box: Box; cells: number }) => {
  const width = (box[2] - box[0]) / cells;

  return (
    <g>
      <Rect box={box} />
      {Array.from({ length: cells - 1 }, (_, index) => {
        const x = box[0] + (index + 1) * width;

        return (
          <line
            className="sheet-line"
            key={x}
            stroke={renderStyle.color}
            strokeWidth={renderStyle.stroke}
            x1={x}
            x2={x}
            y1={box[1]}
            y2={box[3]}
          />
        );
      })}
    </g>
  );
};

const FieldFrame = ({ field }: { field: LayoutField }) => {
  switch (field.kind) {
    case 'account':
      return (
        <>
          <Cells
            box={field.prefix.box}
            cells={field.prefix.cells}
          />
          <Cells
            box={field.digits.box}
            cells={field.digits.cells}
          />
        </>
      );
    case 'amount':
      return (
        <>
          <Rect
            box={[
              field.currency.box[0],
              field.box[1],
              field.box[2],
              field.box[3],
            ]}
          />
          <Rect box={field.currency.box} />
        </>
      );
    case 'blank':
    case 'text':
      return <Rect box={field.box} />;
    case 'cells':
      return (
        <Cells
          box={field.box}
          cells={field.cells}
        />
      );
    case 'multiline':
      return (
        <>
          {field.rowFrames.map((row) => (
            <Rect
              box={row}
              key={row.join(',')}
            />
          ))}
        </>
      );
    case 'segmented':
      return (
        <>
          {field.segments.map((segment) => (
            <Rect
              box={segment.box}
              key={segment.box.join(',')}
            />
          ))}
        </>
      );
    default:
      return null;
  }
};

const StaticPart = ({
  element,
  layout,
}: {
  element: StaticElement;
  layout: FormLayout;
}) => {
  const fonts = layoutFonts(layout);

  if (element.kind === 'text') {
    return (
      <text
        className="sheet-label"
        fontSize={element.size ?? fonts.label.size}
        fontWeight={element.bold ? 700 : 400}
        textAnchor={element.align === 'right' ? 'end' : 'start'}
        x={element.at[0]}
        y={element.at[1]}
      >
        {element.text}
      </text>
    );
  }

  return (
    <g data-static={element.id}>
      <Rect
        box={element.box}
        color={element.color}
        dashed={element.dashed}
        stroke={element.stroke}
      />
      {element.text && element.textAt ? (
        <text
          className="sheet-hint"
          fill={element.color ?? renderStyle.color}
          fontSize={element.textSize ?? fonts.label.size}
          x={element.textAt[0]}
          y={element.textAt[1]}
        >
          {element.text}
        </text>
      ) : null}
      {element.lines?.map((line, index) => (
        <text
          className="sheet-title"
          fontSize={fonts.title.size}
          fontWeight={element.bold ? fonts.title.weight : 400}
          key={line}
          textAnchor="middle"
          x={element.centerX ?? (element.box[0] + element.box[2]) / 2}
          y={element.lineBaselines?.[index] ?? element.box[1]}
        >
          {line}
        </text>
      ))}
    </g>
  );
};

export const FormSheet = ({
  activeField = null,
  ariaLabel,
  className,
  editableFields,
  layout,
  runs,
  warningFields,
}: FormSheetProps) => {
  const fonts = layoutFonts(layout);
  const byField = new Map<string, TextRun[]>();

  for (const run of runs) {
    byField.set(run.fieldId, [...(byField.get(run.fieldId) ?? []), run]);
  }

  return (
    <svg
      aria-label={ariaLabel}
      className={className}
      fill={renderStyle.color}
      fontFamily={renderStyle.fontFamily}
      lang="mk"
      role="img"
      viewBox={`0 0 ${String(layout.canvas.width)} ${String(layout.canvas.height)}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        className="sheet-paper"
        fill="#ffffff"
        height={layout.canvas.height}
        width={layout.canvas.width}
      />
      {layout.static.map((element) => (
        <StaticPart
          element={element}
          key={element.id}
          layout={layout}
        />
      ))}
      {layout.fields.map((field) => (
        <g
          className={cn(
            'sheet-field',
            editableFields?.has(field.id) && 'is-editable',
            activeField === field.id && 'is-active',
            warningFields?.has(field.id) && 'has-warning',
          )}
          data-frame={field.id}
          key={field.id}
        >
          <FieldFrame field={field} />
          {field.label !== null && field.labelAt ? (
            <text
              className="sheet-label"
              fontSize={fonts.label.size}
              fontWeight={fonts.label.weight}
              x={field.labelAt[0]}
              y={field.labelAt[1]}
            >
              {field.label}
            </text>
          ) : null}
        </g>
      ))}
      {layout.fields.map((field) => (
        <g
          className={activeField === field.id ? 'is-active' : undefined}
          data-field={field.id}
          key={field.id}
        >
          {(byField.get(field.id) ?? []).map((run) => (
            <text
              className={run.placeholder ? 'sheet-placeholder' : 'sheet-value'}
              data-placeholder={run.placeholder ? 'true' : undefined}
              fill={
                run.placeholder
                  ? renderStyle.placeholderColor
                  : renderStyle.color
              }
              fontSize={run.size}
              fontWeight={run.weight}
              key={`${run.text}@${String(run.x)},${String(run.y)}`}
              textAnchor={run.anchor}
              x={run.x}
              xmlSpace="preserve"
              y={run.y}
            >
              {run.text}
            </text>
          ))}
        </g>
      ))}
    </svg>
  );
};
