import { PrinterIcon } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

import { EbankingPanel } from '@/components/EbankingPanel';
import { Footer } from '@/components/Footer';
import { FormSheet } from '@/components/FormSheet';
import { Header } from '@/components/Header';
import { OrderEditor } from '@/components/OrderEditor';
import { Pp50Notice } from '@/components/Pp50Notice';
import { PresetPicker } from '@/components/PresetPicker';
import { PreviewZoom } from '@/components/PreviewZoom';
import { PrintOptions } from '@/components/PrintOptions';
import { PrintSheet } from '@/components/PrintSheet';
import { SharePanel } from '@/components/SharePanel';
import { Button } from '@/components/ui/button';
import { Panel, PanelTitle } from '@/components/ui/card';
import { useAdvancedMode } from '@/hooks/use-advanced-mode';
import { useLanguage } from '@/hooks/use-language';
import { useOrderModels } from '@/hooks/use-order-models';
import { useOrderState } from '@/hooks/use-order-state';
import { usePrintTracking } from '@/hooks/use-print-tracking';
import { trackShareLinkCopied, trackValueCopied } from '@/lib/analytics';
import { copyText } from '@/lib/clipboard';
import { type EbankingFieldId, ebankingValues } from '@/lib/ebanking';
import { editorLabel } from '@/lib/forms/ktb-fields';
import { ktbLayout } from '@/lib/forms/ktb-layout';
import { format, t } from '@/lib/i18n';
import { previewAriaLabel } from '@/lib/order-summary';
import { updatePageMetadata } from '@/lib/page-metadata';
import { findPreset, presetAmountHint, presetsData } from '@/lib/presets';
import { buildShareUrl, changedShareFields } from '@/lib/share';

const App = () => {
  const [language, setLanguage] = useLanguage();
  const state = useOrderState();
  const { order, presetId } = state;
  const [announcement, setAnnouncement] = useState('');
  const [shareDescription, setShareDescription] = useState(false);
  const { advanced, advancedForced, base, revealField, setAdvanced } =
    useAdvancedMode(presetId);
  const printSheet = usePrintTracking(presetId);

  const preset = findPreset(presetId);

  useEffect(() => {
    updatePageMetadata(language, presetId, document);
  }, [language, presetId]);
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
        { order, presetId },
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
        <div className="grid gap-3">
          <h1 className="text-2xl font-bold sm:text-3xl">{t.app.title}</h1>
          <p className="text-muted-foreground">
            {t.app.intro}
            {t.app.formLanguageNote ? ` ${t.app.formLanguageNote}` : null}
          </p>
          <Pp50Notice />
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="grid min-w-0 gap-4 lg:col-start-1 lg:row-start-1">
            <PresetPicker
              onSelect={state.selectPreset}
              selectedId={presetId}
            />
            <OrderEditor
              advanced={advanced}
              advancedForced={advancedForced}
              amountHint={(preset && presetAmountHint(preset)) ?? null}
              base={base}
              creditPrices={
                preset?.creditCalculator ? presetsData.creditPrices : null
              }
              onAdvancedChange={setAdvanced}
              onChange={state.updateField}
              onClearPayer={state.forgetPayer}
              onRememberChange={state.changeRemember}
              onReset={state.resetToPreset}
              order={order}
              remember={state.remember}
              suggestedPurposeCode={
                preset ? presetsData.defaults.purposeCode : null
              }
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
                className="rounded-lg border bg-muted/50 p-1.5 sm:p-3"
                data-testid="preview"
              >
                <FormSheet
                  ariaLabel={ariaLabel}
                  className="sheet-screen block h-auto w-full rounded-md shadow-sm ring-1 ring-border"
                  layout={ktbLayout}
                  runs={previewModel.runs}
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
