import { FieldsWidgetLabelWidthContext } from '@/page-layout/widgets/fields/contexts/FieldsWidgetLabelWidthContext';
import { StyledWidgetScrollContainer } from '@/ui/layout/components/WidgetContentContainer';
import { type ReactNode, useLayoutEffect, useRef, useState } from 'react';

type FieldsWidgetLabelWidthProviderProps = {
  isLabelWidthAutoFit?: boolean | null;
  children: ReactNode;
};

export const FieldsWidgetLabelWidthProvider = ({
  isLabelWidthAutoFit,
  children,
}: FieldsWidgetLabelWidthProviderProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [labelWidth, setLabelWidth] = useState(90);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!isLabelWidthAutoFit || !container) {
      return;
    }
    const context = document.createElement('canvas').getContext('2d');
    if (!context) {
      return;
    }
    let measuredLabels = '';
    const measure = () => {
      const labels = [...container.querySelectorAll('[data-field-label]')];
      const labelKey = labels.map((label) => label.textContent).join('\0');
      if (labels.length === 0 || labelKey === measuredLabels) {
        return;
      }
      measuredLabels = labelKey;
      const widths = labels.map((label) => {
        const textNode = document
          .createTreeWalker(label, NodeFilter.SHOW_TEXT)
          .nextNode();
        if (!textNode) {
          return 0;
        }
        context.font = getComputedStyle(textNode.parentElement ?? label).font;
        return context.measureText(textNode.textContent ?? '').width;
      });
      setLabelWidth(Math.ceil(Math.max(...widths)));
    };
    measure();
    // Cells and collapsed groups can mount after the widget's first render.
    const observer = new MutationObserver(measure);
    observer.observe(container, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [isLabelWidthAutoFit]);

  return (
    <FieldsWidgetLabelWidthContext.Provider
      value={isLabelWidthAutoFit ? labelWidth : 90}
    >
      <StyledWidgetScrollContainer ref={containerRef}>
        {children}
      </StyledWidgetScrollContainer>
    </FieldsWidgetLabelWidthContext.Provider>
  );
};
