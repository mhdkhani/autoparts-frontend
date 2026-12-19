'use client';

import { useState, useEffect, type FormEvent } from 'react';
import { adminSend, adminUpload, useAdminForm } from '@admin/lib/client-api';
import { vehicleSummary, type VehicleDetails } from '@shared/vehicle-summary';
import { vehicleStates, type Vehicle } from '@admin/lib/vehicles';
import { Button, Field, FieldControl, Fieldset, Form, FormActions, FormError, Input, Select } from '../ui';
import css from './catalog.module.css';

type Key = Exclude<keyof Vehicle, 'id' | 'makeId' | 'modelId' | 'generationId' | 'status'>;
type Spec = [Key, string, ('number' | 'period' | 'required')?];
const groups: { name: string; fields: Spec[] }[] = [
  {
    name: 'هویت خودرو',
    fields: [
      ['group', 'گروه خودروسازی'],
      ['groupEn', 'نام انگلیسی گروه'],
      ['make', 'برند خودرو', 'required'],
      ['makeEn', 'نام انگلیسی برند'],
      ['model', 'مدل', 'required'],
      ['modelEn', 'نام انگلیسی مدل'],
      ['modelSlug', 'نامک مدل'],
      ['generation', 'نسل', 'required'],
      ['chassis', 'کد اتاق'],
      ['fromYear', 'سال شروع نسل', 'number'],
      ['toYear', 'سال پایان نسل', 'number'],
      ['facelift', 'فیس‌لیفت'],
      ['faceliftFrom', 'آغاز فیس‌لیفت (YYYY-MM-DD)'],
      ['faceliftTo', 'پایان فیس‌لیفت (YYYY-MM-DD)'],
      ['faceliftMarket', 'بازار فیس‌لیفت'],
      ['trim', 'نام فارسی تیپ'],
      ['trimEn', 'نام انگلیسی تیپ'],
      ['variant', 'نسخه خودرو (واریانت)'],
    ],
  },
  {
    name: 'مشخصات فنی نسخه',
    fields: [
      ['engineCode', 'کد موتور'],
      ['displacementCc', 'حجم موتور (cc)', 'number'],
      ['fuel', 'سوخت'],
      ['aspiration', 'تنفس موتور'],
      ['powerHp', 'قدرت موتور (hp)', 'number'],
      ['gearboxCode', 'کد گیربکس'],
      ['gearboxType', 'نوع گیربکس'],
      ['gears', 'تعداد دنده', 'number'],
      ['drive', 'انتقال نیرو'],
      ['doors', 'تعداد در', 'number'],
      ['market', 'بازار عرضه'],
      ['productionFrom', 'تولید از', 'period'],
      ['productionTo', 'تولید تا', 'period'],
      ['modification', 'کد نسخه فنی'],
      ['framePrefix', 'پیشوند شاسی'],
    ],
  },
  {
    name: 'منبع و بازبینی',
    fields: [
      ['source', 'مرجع یا نشانی کاتالوگ'],
      ['externalId', 'شناسه نسخه در منبع'],
    ],
  },
];
const LIST = '/admin/catalog/vehicles';
export default function VehicleForm({
  vehicle,
  makes = [],
}: {
  vehicle?: Vehicle;
  makes?: string[];
}) {
  const [details, setDetails] = useState<VehicleDetails>(vehicle ?? {});
  const [imageUrl, setImageUrl] = useState(vehicle?.imageUrl ?? '');
  const [uploading, setUploading] = useState(false);
  const form = useAdminForm(LIST);
  const [lookup, setLookup] = useState<{ key: Key; text: string }>();
  const [suggestions, setSuggestions] = useState<string[]>([]);
  useEffect(() => {
    setSuggestions([]);
    if (!lookup || lookup.key === 'make') return;
    let active = true;
    const timer = setTimeout(async () => {
      const result = await adminSend<string[]>('GET', '/catalog/vehicles/suggestions/' + lookup.key + '?' + new URLSearchParams({ q: lookup.text }));
      if (active && result.ok) setSuggestions(result.data);
    }, 150);
    return () => { active = false; clearTimeout(timer); };
  }, [lookup]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (uploading) return;
    const data = new FormData(e.currentTarget);
    const payload: Record<string, string | number | null> = { status: String(data.get('status')) };
    for (const g of groups)
      for (const [key, label, type] of g.fields) {
        const val = String(data.get(key) ?? '').trim();
        if (type === 'required' && !val) {
          form.setError('«' + label + '» را وارد کنید');
          return;
        }
        payload[key] = !val ? null : type === 'number' ? Number(val) : val;
      }
    await form.send(
      vehicle ? 'PUT' : 'POST',
      '/catalog/vehicles' + (vehicle ? '/' + vehicle.id : ''),
      { ...payload, imageUrl: imageUrl || null },
      'مشخصات خودرو ذخیره شد.',
    );
  }
  return (
    <Form onSubmit={submit} onChange={event => {
      const field = event.target;
      if ((field instanceof HTMLInputElement || field instanceof HTMLSelectElement) && field.name)
        setDetails(current => ({ ...current, [field.name]: field.value.trim() }));
    }}>
      <div className={css.vehicleSummary} role="status" aria-label="خلاصه مشخصات خودرو">
        {vehicleSummary(details) || 'برند و مدل خودرو را وارد کنید'}
      </div>
      <FormError>{form.error}</FormError>
      {groups.map((g) => (
        <Fieldset key={g.name} legend={g.name}>
          <div className={css.twoCols}>
            {g.fields.map(([key, label, type]) => {
              const list = key === 'make' ? makes : lookup?.key === key ? suggestions : [];
              return (
                <Field
                  key={key}
                  label={label}
                  htmlFor={key}
                  required={type === 'required'}
                  hint={type === 'period' ? 'سال میلادی، سال-ماه یا تاریخ دقیق طبق منبع' : undefined}
                >
                  {key === 'drive' ? (
                    <Select id={key} name={key} defaultValue={vehicle?.drive ?? ''}>
                      <option value="">نامعلوم</option>
                      {['FWD', 'RWD', 'AWD', '4WD'].map((opt) => (
                        <option key={opt}>{opt}</option>
                      ))}
                    </Select>
                  ) : (
                    <Input
                      id={key}
                      name={key}
                      onFocus={event => setLookup({ key, text: event.currentTarget.value })}
                      onChange={event => setLookup({ key, text: event.currentTarget.value })}
                      list={list.length ? 'list-' + key : undefined}
                      type={type === 'number' ? 'number' : 'text'}
                      step={key === 'powerHp' ? '0.1' : undefined}
                      defaultValue={vehicle?.[key] ?? ''}
                    />
                  )}
                  {list.length > 0 && (
                    <datalist id={'list-' + key}>
                      {list.map((v) => (
                        <option value={v} key={v} />
                      ))}
                    </datalist>
                  )}
                </Field>
              );
            })}
          </div>
        </Fieldset>
      ))}
      <Field label="عکس خودرو" htmlFor="vehicle-image">
        <FieldControl id="vehicle-image" field={{ type: 'image' }} value={imageUrl} onChange={setImageUrl}
          uploadImage={async file => {
            setUploading(true);
            try { return await adminUpload('/catalog/vehicles/upload', file); }
            finally { setUploading(false); }
          }} />
      </Field>
      <Field label="وضعیت نسخه" htmlFor="status">
        <Select id="status" name="status" defaultValue={vehicle?.status ?? 'draft'}>
          {Object.entries(vehicleStates).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </Select>
      </Field>
      <FormActions>
        <Button type="submit" variant="primary" disabled={!!form.busy || uploading}>
          ذخیره مشخصات خودرو
        </Button>
        <Button href={LIST}>انصراف</Button>
      </FormActions>
    </Form>
  );
}
