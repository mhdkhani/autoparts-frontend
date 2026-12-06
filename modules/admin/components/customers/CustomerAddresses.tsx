'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { CustomerValidation } from '@shared/customer-validation';
import { adminSend } from '@admin/lib/client-api';
import type { AddressOptions, CustomerAddress, CustomerDetail } from '@admin/lib/types';
import { Button, Card, EmptyState, Field, Form, FormActions, FormError, Input, Select, Textarea, useToast } from '../ui';
import styles from './customers.module.css';

const coordinates = [
  { key: 'lat', label: 'عرض جغرافیایی', limit: 90 },
  { key: 'long', label: 'طول جغرافیایی', limit: 180 },
] as const;

export default function CustomerAddresses({ customer }: { customer: CustomerDetail }) {
  const [addresses, setAddresses] = useState(customer.addresses);
  const [editing, setEditing] = useState<CustomerAddress | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [options, setOptions] = useState<AddressOptions | null>(null);
  const toast = useToast();
  const router = useRouter();

  async function editAddress(address: CustomerAddress) {
    setError('');
    if (!options) {
      setBusy(true);
      const result = await adminSend<AddressOptions>('GET', '/locations/address-options');
      setBusy(false);
      if (!result.ok) { setError(result.error); return; }
      setOptions(result.data);
    }
    setEditing(address);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || busy) return;
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? '').trim();
    const number = (key: string) => text(key) ? Number(text(key)) : null;
    const postalCode = CustomerValidation.normalizeDigits(String(data.get('postalCode') ?? ''));
    if (!CustomerValidation.isPostalCode(postalCode)) {
      setError('کد پستی باید دقیقاً ۱۰ رقم باشد.');
      return;
    }
    setBusy(true);
    setError('');
    const result = await adminSend<{ address: CustomerAddress }>('PUT', '/customers/' + customer.id + '/addresses/' + editing.id, {
      title: text('title'), street: text('street'), postalCode,
      cityId: number('cityId'), regionId: number('regionId'),
      lat: number('lat'), long: number('long'),
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    const saved = result.data.address;
    setAddresses(current => current.map(address => address.id === saved.id ? saved : address));
    setEditing(null);
    toast.success('آدرس مشتری ذخیره شد.');
    router.refresh();
  }

  if (!addresses.length) return <EmptyState title="برای این مشتری آدرسی ثبت نشده است." />;
  if (!editing) return <div className={styles.addressList}>
    <FormError>{error}</FormError>
    {addresses.map(address => <Card key={address.id} title={address.title}
      actions={<Button size="sm" disabled={busy} onClick={() => editAddress(address)}>ویرایش آدرس</Button>}>
      <p>{[address.regionName ?? address.regionLabel, address.cityName ?? address.cityLabel, address.street].filter(Boolean).join('، ')}</p>
      <p>کد پستی <bdi>{address.postalCode}</bdi></p>
    </Card>)}
  </div>;

  return <Form key={editing.id} noValidate={false} onSubmit={save}>
    <h2>ویرایش آدرس «{editing.title}»</h2>
    <FormError>{error}</FormError>
    <div className={styles.fields}>
      <Field label="عنوان آدرس" htmlFor="address-title" required>
        <Input id="address-title" name="title" defaultValue={editing.title} required />
      </Field>
      <Field label="کد پستی" htmlFor="address-postal" hint="کد پستی ۱۰ رقمی را وارد کنید." required>
        <Input id="address-postal" name="postalCode" ltr inputMode="numeric" autoComplete="postal-code"
          defaultValue={editing.postalCode} required />
      </Field>
      <Field label="استان" htmlFor="address-region" required>
        <Select id="address-region" name="regionId" required value={editing.regionId}
          onChange={event => setEditing({ ...editing, regionId: Number(event.target.value), cityId: 0 })}>
          {options?.regions.map(region => <option key={region.id} value={region.id}>{region.name}</option>)}
        </Select>
      </Field>
      <Field label="شهر" htmlFor="address-city" required>
        <Select id="address-city" name="cityId" required value={editing.cityId || ''}
          onChange={event => setEditing({ ...editing, cityId: Number(event.target.value) })}>
          <option value="">انتخاب شهر</option>
          {options?.cities.filter(city => city.regionId === editing.regionId).map(city =>
            <option key={city.id} value={city.id}>{city.name}</option>)}
        </Select>
      </Field>
      <Field label="نشانی" htmlFor="address-street" required>
        <Textarea id="address-street" name="street" defaultValue={editing.street} required />
      </Field>
      {coordinates.map(({ key, label, limit }) => <Field key={key} label={label} htmlFor={'address-' + key}>
        <Input id={'address-' + key} name={key} type="number" step="0.000001" min={-limit} max={limit}
          ltr defaultValue={editing[key] ?? ''} />
      </Field>)}
    </div>
    <FormActions>
      <Button type="submit" variant="primary" loading={busy}>ذخیرهٔ آدرس</Button>
      <Button disabled={busy} onClick={() => setEditing(null)}>انصراف</Button>
    </FormActions>
  </Form>;
}
