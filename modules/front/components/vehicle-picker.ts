import { vehicleSummary, type VehicleDetails } from '@shared/vehicle-summary';
import { garage, type VehicleInput } from '../account/previewStore';

type CatalogRow = VehicleDetails & { id: number; name?: string; trimId?: number | null };
const stages = [['make', 'برند خودرو'], ['model', 'مدل'], ['generation', 'نسل'], ['configuration', 'تیپ و نسخه خودرو']] as const;

/** Shared by the React storefront and the native account form. */
export function mountVehiclePicker(root: HTMLElement, initial: VehicleInput | undefined,
  changed: (value: VehicleInput | null) => void) {
  const summary = document.createElement('output');
  summary.className = 'vehicle-selection-summary';
  summary.setAttribute('aria-label', 'خلاصه مشخصات خودرو');
  const controls = document.createElement('div');
  controls.className = 'vehicle-selection-fields';
  const notice = document.createElement('span');
  notice.setAttribute('role', 'status');
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.textContent = 'تلاش دوباره';
  retry.hidden = true;
  root.replaceChildren(summary, controls, notice, retry);
  let current = initial ?? null;
  let draft: VehicleDetails = {};
  let pending: AbortController | undefined;
  let ids = new URLSearchParams();
  function display() {
    summary.textContent = current ? garage.label(current) : vehicleSummary(draft) || 'خودروی خود را انتخاب کنید';
    changed(current);
  }
  function select(label: string) {
    const field = document.createElement('label');
    field.textContent = label;
    const input = document.createElement('select');
    input.add(new Option('انتخاب ' + label, ''));
    field.append(input);
    controls.append(field);
    return input;
  }
  function year(row: CatalogRow) {
    const first = Number(String(row.productionFrom || row.fromYear || '').slice(0, 4));
    const last = Number(String(row.productionTo || row.toYear || '').slice(0, 4));
    const years = select('سال ساخت');
    const end = last || Math.max(first, new Date().getFullYear());
    for (let y = end; y >= (first || 1880); y--) years.add(new Option(String(y), String(y)));
    years.onchange = () => {
      if (current) current = { ...current, year: years.value || undefined };
      display();
    };
  }
  async function load(index: number, restore = false) {
    const [step, label] = stages[index];
    const previous = { ...draft };
    const previousIds = ids.toString();
    const request = new AbortController();
    pending = request;
    retry.hidden = true;
    notice.textContent = 'در حال دریافت ' + label + '…';
    try {
      const query = new URLSearchParams(previousIds);
      query.set('step', step);
      const response = await fetch('/api/v1/vehicles/options?' + query, { credentials: 'omit', signal: request.signal });
      if (!response.ok) throw new Error();
      const rows: CatalogRow[] = await response.json();
      if (request.signal.aborted) return;
      notice.textContent = rows.length ? '' : 'گزینه‌ی منتشرشده‌ای موجود نیست.';
      function clearAfter(count: number) {
        pending?.abort();
        retry.hidden = true;
        notice.textContent = '';
        while (controls.children.length > count) controls.lastElementChild!.remove();
        draft = { ...previous };
        ids = new URLSearchParams(previousIds);
        current = null;
      }
      if (step === 'configuration') {
        const trim = select('تیپ');
        trim.disabled = !rows.length;
        const trims = new Map(rows.map(row => [String(row.trimId ?? 'none'), row]));
        for (const [id, row] of trims)
          trim.add(new Option([row.trim, row.trimEn].filter(Boolean).join(' / ') || 'بدون تیپ ثبت‌شده', id));
        trim.onchange = () => {
          clearAfter(index + 1);
          const chosen = trims.get(trim.value);
          if (chosen) {
            draft = { ...draft, trim: chosen.trim, trimEn: chosen.trimEn };
            const version = select('نسخه خودرو');
            const matches = rows.filter(row => row.trimId === chosen.trimId);
            for (const row of matches) version.add(new Option(vehicleSummary({
              ...row, group: null, groupEn: null, make: null, makeEn: null, model: null, modelEn: null, generation: null, trim: null, trimEn: null,
            }) + ' · #' + row.id, String(row.id)));
            const chooseVersion = (restoreYear = false) => {
              clearAfter(index + 2);
              draft = { ...draft, trim: chosen.trim, trimEn: chosen.trimEn };
              const row = matches.find(item => String(item.id) === version.value);
              if (row) {
                current = { brand: String(row.make), model: String(row.model), trim: String(row.trim || ''),
                  details: row, configId: row.id };
                year(row);
                if (restoreYear && initial?.year) {
                  const input = controls.lastElementChild!.querySelector('select')!;
                  input.value = initial.year;
                  if (input.value && input.validity.valid) current.year = input.value;
                }
              }
              display();
            };
            version.onchange = () => chooseVersion();
            if (restore && matches.some(row => row.id === initial?.configId)) {
              version.value = String(initial!.configId);
              chooseVersion(true);
            }
          }
          display();
          restore = false;
        };
        const restored = restore && rows.find(row => row.id === initial?.configId);
        if (restored) {
          trim.value = String(restored.trimId ?? 'none');
          trim.dispatchEvent(new Event('change'));
        }
        return;
      }
      const input = select(label);
      input.disabled = !rows.length;
      for (const row of rows) input.add(new Option(row.name, String(row.id)));
      const chooseParent = (restoreChild = false) => {
        clearAfter(index + 1);
        const row = rows.find(item => String(item.id) === input.value);
        if (row) {
          draft = { ...draft, [step]: row.name };
          ids.set(step + 'Id', String(row.id));
          void load(index + 1, restoreChild);
        }
        display();
      };
      input.onchange = () => chooseParent();
      if (restore && initial?.configId) {
        const name = step === 'make' ? initial.brand : step === 'model' ? initial.model : initial.details?.generation;
        const row = rows.find(item => item.name === name);
        if (row) {
          input.value = String(row.id);
          chooseParent(true);
        }
      }
    } catch {
      if (request.signal.aborted) return;
      notice.textContent = 'دریافت اطلاعات خودرو انجام نشد.';
      retry.hidden = false;
      retry.onclick = () => { void load(index, restore); };
    }
  }
  display();
  void load(0, !!initial?.configId);
  return () => { pending?.abort(); root.replaceChildren(); };
}
