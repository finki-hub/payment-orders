import { PrinterIcon } from 'lucide-react';
import { useCallback, useState } from 'react';

import { AmountTools } from '@/components/AmountTools';
import { EbankingPanel } from '@/components/EbankingPanel';
import { Footer } from '@/components/Footer';
import { FormSheet } from '@/components/FormSheet';
import { Header } from '@/components/Header';
import { OrderEditor } from '@/components/OrderEditor';
import { PageIntro } from '@/components/PageIntro';
import { PresetPicker } from '@/components/PresetPicker';
import { PreviewZoom } from '@/components/PreviewZoom';
import { PrintOptions } from '@/components/PrintOptions';
import { PrintSheet } from '@/components/PrintSheet';
import { SharePanel } from '@/components/SharePanel';
import { Button } from '@/components/ui/button';
import { Panel, PanelTitle } from '@/components/ui/card';
import { useAdvancedMode } from '@/hooks/use-advanced-mode';
import { usePlanner } from '@/hooks/use-credit-choice';
import { useLanguage, usePageMetadata } from '@/hooks/use-language';
import { useOrderModels } from '@/hooks/use-order-models';
import { useOrderState } from '@/hooks/use-order-state';
import { usePreviewLinks } from '@/hooks/use-preview-links';
import { usePrintTracking } from '@/hooks/use-print-tracking';
import { trackShareLinkCopied, trackValueCopied } from '@/lib/analytics';
import { copyText } from '@/lib/clipboard';
import { type EbankingFieldId, ebankingValues } from '@/lib/ebanking';
import { editorLabel } from '@/lib/forms/ktb-fields';
import { ktbLayout } from '@/lib/forms/ktb-layout';
import { format, t } from '@/lib/i18n';
import { previewAriaLabel } from '@/lib/order-summary';
import {
  findPreset,
  presetAmountHint,
  suggestedPurposeCode,
} from '@/lib/presets';
import { buildShareUrl, changedShareFields } from '@/lib/share';

const App = () => {
  const [language, setLanguage] = useLanguage();
  const state = useOrderState();
  const { order, presetId } = state;
  const [announcement, setAnnouncement] = useState('');
  const [shareDescription, setShareDescription] = useState(false);
  const { advanced, advancedForced, base, revealField, setAdvanced, view } =
    useAdvancedMode(presetId);
  const printSheet = usePrintTracking(presetId);

  const preset = findPreset(presetId);
  const planner = usePlanner();
  const { editableFields, focusedField, previewRef } = usePreviewLinks(view);

  usePageMetadata(language, presetId);
  const { previewModel, printModel, values, warnings, warningsByField } =
    useOrderModels(order, language);

  const announce = useCallback((message: string) => {
    // Clearing first makes screen readers repeat an identical message.
    setAnnouncement('');
    requestAnimationFrame(() => {
      setAnnouncement(message);
    });
  }, []);

  const ariaLabel = previewAriaLabel(order, values);
  const changedFields = changedShareFields(presetId, order);

  const copyValue = async (
    id: EbankingFieldId,
    value: string,
    label: string,
  ) => {
    const ok = await copyText(value);

    announce(ok ? format(t.actions.copied, { label }) : t.actions.copyFailed);
    if (ok) trackValueCopied(id);

    return ok;
  };

  const copyShareLink = async () => {
    const ok = await copyText(
      buildShareUrl(
        `${location.origin}${location.pathname}`,
        { choiceId: state.choiceId, order, presetId },
        { includeDescription: shareDescription },
      ),
    );

    announce(ok ? t.share.copied : t.actions.copyFailed);
    if (ok) trackShareLinkCopied(presetId);

    return ok;
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:ring-2 focus:ring-ring print:hidden"
        href="#main"
      >
        {t.app.skipToContent}
      </a>
      <Header
        language={language}
        onLanguageChange={setLanguage}
      />

      <main
        className="container mx-auto grid flex-1 gap-4 py-4 sm:py-6 print:hidden"
        id="main"
      >
        <PageIntro />

        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="grid min-w-0 gap-4 lg:col-start-1 lg:row-start-1">
            <PresetPicker
              {...planner}
              onSelect={state.selectPreset}
              selectedId={presetId}
            />
            <OrderEditor
              advanced={advanced}
              advancedForced={advancedForced}
              amountHint={(preset && presetAmountHint(preset)) ?? null}
              amountTools={
                <AmountTools
                  choiceId={state.choiceId}
                  order={order}
                  {...planner}
                  onChange={state.updateField}
                  onChoice={state.selectChoice}
                  preset={preset}
                />
              }
              base={base}
              onAdvancedChange={setAdvanced}
              onChange={state.updateField}
              onClearPayer={state.forgetPayer}
              onRememberChange={state.changeRemember}
              onReset={state.resetToPreset}
              order={order}
              remember={state.remember}
              suggestedPurposeCode={suggestedPurposeCode(preset)}
              view={view}
              warnings={warningsByField}
            />
          </div>

          <div className="min-w-0 self-stretch lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <Panel
              aria-labelledby="preview-title"
              className="grid gap-3 lg:sticky lg:top-4"
            >
              <div className="flex items-center justify-between gap-2">
                <PanelTitle id="preview-title">{t.preview.title}</PanelTitle>
                <div className="flex flex-wrap items-center gap-2">
                  <PreviewZoom
                    ariaLabel={ariaLabel}
                    layout={ktbLayout}
                    runs={previewModel.runs}
                  />
                  <Button
                    onClick={printSheet}
                    type="button"
                  >
                    <PrinterIcon
                      aria-hidden="true"
                      className="size-4"
                    />
                    {t.print.button}
                  </Button>
                </div>
              </div>
              <div
                data-testid="preview"
                ref={previewRef}
              >
                <FormSheet
                  activeField={focusedField}
                  ariaLabel={ariaLabel}
                  className="sheet-screen block h-auto w-full rounded-md shadow-sm ring-1 ring-border"
                  editableFields={editableFields}
                  layout={ktbLayout}
                  runs={previewModel.runs}
                  warningFields={new Set(warningsByField.keys())}
                />
              </div>
              <PrintOptions
                onRevealField={revealField}
                warnings={warnings}
              />
            </Panel>
          </div>

          <div className="grid min-w-0 gap-4 lg:col-start-1 lg:row-start-2">
            <EbankingPanel
              onCopy={copyValue}
              values={ebankingValues(order)}
            />
            {advanced ? (
              <SharePanel
                changedLabels={changedFields
                  .filter(
                    (field) => field !== 'description' || shareDescription,
                  )
                  .map((field) => editorLabel(field))}
                descriptionChanged={changedFields.includes('description')}
                includeDescription={shareDescription}
                onCopy={copyShareLink}
                onIncludeDescriptionChange={setShareDescription}
              />
            ) : null}
          </div>
        </div>
      </main>

      <Footer />

      <PrintSheet
        ariaLabel={ariaLabel}
        runs={printModel.runs}
      />

      <div
        aria-live="polite"
        className="sr-only"
        data-testid="live-region"
        role="status"
      >
        {announcement}
      </div>
    </div>
  );
};

export default App;
