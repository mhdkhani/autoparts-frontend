'use client';

import type { FormEvent } from 'react';
import { useAdminForm } from '@admin/lib/client-api';
import { LOCATION_SECTIONS, type LocationKind } from '@admin/lib/nav';
import type { City, Region } from '@admin/lib/types';
import { Button, Field, Form, FormActions, FormError, Input, Select } from '../ui';

export default function LocationForm({ kind, item, regions }: { kind: LocationKind; item: Region | City | null; regions: Region[] }) {
  const section = LOCATION_SECTIONS[kind];
  const form = useAdminForm(section.href);
  const city = kind === 'cities';
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    if (!name) return form.setError('نام ' + section.singular + ' را وارد کنید.');
    await form.send(item ? 'PUT' : 'POST', '/locations/' + kind + (item ? '/' + item.id : ''),
      { name, ...(city && { regionId: Number(data.get('regionId')) }) }, section.singular + ' ذخیره شد.');
  }
  return <Form fullWidth onSubmit={submit} noValidate={false}>
    <FormError>{form.error}</FormError>
    <Field label={'نام ' + section.singular} htmlFor="location-name" required>
      <Input id="location-name" name="name" required defaultValue={item?.name ?? ''} />
    </Field>
    {city && <Field label="استان" htmlFor="city-region" required hint={!regions.length ? 'ابتدا باید یک استان ثبت شود.' : undefined}>
      <Select id="city-region" name="regionId" required defaultValue={item && 'regionId' in item ? item.regionId : ''}>
        <option value="">انتخاب استان</option>
        {regions.map(region => <option key={region.id} value={region.id}>{region.name}</option>)}
      </Select>
    </Field>}
    <FormActions>
      <Button type="submit" variant="primary" loading={form.busy === 'save'} disabled={city && !regions.length}>ذخیره</Button>
      <Button href={section.href}>انصراف</Button>
    </FormActions>
  </Form>;
}
