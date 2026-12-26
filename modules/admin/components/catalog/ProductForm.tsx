'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { adminSend, adminUpload, useAdminForm } from '@admin/lib/client-api';
import { type ProductFormDefinition, type ProductChoices, type SimpleProduct, type ProductInventory } from '@admin/lib/types';
import CategorySelectTree from '../marketing/CategorySelectTree';
import { Button, Field, FieldTabs, Form, FormError, Input, PageHeader, Select, useFieldTabs, useToast, type Crumb, type FieldTab } from '../ui';
import ProductRelationsTab from './ProductRelationsTab';
import { useConfirm } from '../ui/UiProvider';
import ProductFitments, { useFitments } from './ProductFitments';
import ProductNumbers from './ProductNumbers';
import { formValue, tabsOf } from './eav-form';
import { InventoryFields, InventoryHistory, useInventoryAdjustments } from './ProductInventory';
import css from './catalog.module.css';

const BASIC_TAB = 'basic';
const STOCK_TAB = 'inventory';
const LIST = '/admin/catalog/products';

export default function ProductForm({ choices, eav, product, inventory, detailHeader, title: baseTitle }: {
  choices: ProductChoices; eav: ProductFormDefinition; product?: SimpleProduct; inventory?: ProductInventory;
  detailHeader?: { crumbs: Crumb[]; backHref: string };
  title?: string;
}) {
  const form = useAdminForm(LIST);
  const toast = useToast();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [saving, setSaving] = useState(false);
  const confirm = useConfirm();
  const [gallery, setGallery] = useState(product?.gallery ?? []);
  const [pendingImages, setPendingImages] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [createdId, setCreatedId] = useState<number>();
  const [galleryError, setGalleryError] = useState('');
  async function uploadImages(id: number, files: File[]) {
    for (const [index, file] of files.entries()) {
      const result = await adminUpload(`/catalog/products/${id}/gallery`, file);
      if (!result.ok) {
        setGalleryError(`${file.name} — ${result.error}`);
        setPendingImages(files.slice(index));
        return false;
      }
      setGallery(previous => [...previous, result.data.url]);
    }
    setPendingImages([]);
    return true;
  }
  async function sendImages(id: number, files: File[]) {
    setUploading(true);
    setGalleryError('');
    try {
      if (await uploadImages(id, files) && !product) {
        router.replace(`${LIST}/${id}`);
        router.refresh();
      }
    } finally {
      setUploading(false);
    }
  }
  async function deleteImage(path: string) {
    const id = product?.id ?? createdId;
    if (!id || !await confirm({ title: 'حذف تصویر', message: 'این تصویر از گالری و سرور حذف شود؟', danger: true })) return;
    setUploading(true);
    setGalleryError('');
    try {
      const result = await adminSend('DELETE', `/catalog/products/${id}/gallery?path=${encodeURIComponent(path)}`);
      if (result.ok) setGallery(images => images.filter(image => image !== path));
      else setGalleryError(result.error);
    } finally {
      setUploading(false);
    }
  }
  const galleryFields = <>
    <Field label="افزودن تصاویر" htmlFor="gallery-files" hint="JPG، JPEG یا PNG · حداکثر ۴۰ میلیون پیکسل">
      <input id="gallery-files" type="file" multiple accept=".jpg,.jpeg,.png" disabled={uploading || saving || (!!pendingImages.length && !!product)}
        onChange={async event => {
          const files = Array.from(event.currentTarget.files ?? []);
          event.currentTarget.value = '';
          if (!files.length) return;
          setGalleryError('');
          if (files.some(file => !/\.(?:jpe?g|png)$/i.test(file.name))) {
            setGalleryError('فقط تصویر JPG، JPEG یا PNG انتخاب کنید.');
            return;
          }
          if (product || createdId) await sendImages(product?.id ?? createdId!, [...pendingImages, ...files]);
          else setPendingImages(previous => [...previous, ...files]);
        }} />
    </Field>
    <FormError>{galleryError}</FormError>
    {!!pendingImages.length && <div>
      <p>{product || createdId ? 'در انتظار آپلود' : 'همراه با ذخیره‌ی محصول آپلود می‌شوند'}</p>
      <ul>{pendingImages.map((file, i) => <li key={i}>{file.name}</li>)}</ul>
      {(product || createdId) && <Button type="button" disabled={uploading}
        onClick={() => sendImages(product?.id ?? createdId!, pendingImages)}>تلاش دوباره</Button>}
      <Button type="button" disabled={uploading} onClick={() => { setPendingImages([]); setGalleryError(''); }}>لغو انتخاب</Button>
    </div>}
    {uploading && <p role="status">در حال ذخیره‌ی تصاویر…</p>}
    {gallery.map((path, i) => <div key={path} style={{ display: 'inline-flex', flexDirection: 'column', marginInlineEnd: 8 }}>
      <a href={path} target="_blank" rel="noreferrer">
      <img src={path} alt={`تصویر ${i + 1} محصول`} width={128} height={128} style={{ objectFit: 'contain' }} />
      </a>
      <Button type="button" variant="danger" disabled={uploading || saving} onClick={() => deleteImage(path)}>حذف تصویر {i + 1}</Button>
    </div>)}
  </>;
  const [equivalents, setEquivalents] = useState<string[]>([]);
  const fitments = useFitments(product?.fitments);
  const [selectedBrand, setSelectedBrand] = useState(product?.brandId ?? 0);
  const [selectedCategories, setSelectedCategories] = useState<Set<number>>(() => new Set(product?.categoryIds ?? []));
  const stock = useInventoryAdjustments(inventory);
  const attributeTabs = tabsOf(eav);
  const titleFields = attributeTabs.flatMap(t => t.fields.filter(f => f.key === 'product_title'));
  const tabs: FieldTab[] = [
    { key: BASIC_TAB, label: 'اطلاعات پایه', fields: titleFields, content: <>
        <Field label="شناسه فروش (SKU)" htmlFor="sku" required><Input ltr id="sku" name="sku" maxLength={80} defaultValue={product?.sku} /></Field>
        <Field label="برند قطعه" htmlFor="brand" required><Select id="brand" name="brand" value={selectedBrand || ''} onChange={e=>setSelectedBrand(Number(e.target.value))}>
          <option value="">— انتخاب کنید —</option>{choices.brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </Select></Field>
        <Field label="دسته‌بندی‌های محصول" htmlFor="categories">
          <CategorySelectTree categories={choices.categories} selected={selectedCategories} onChange={setSelectedCategories} />
        </Field>
        <Field label="کشور تولید" htmlFor="country" required={eav.countryRequired}><Select id="country" name="country" defaultValue={product?.countryCode ?? ''}>
          <option value="">— نامعلوم —</option>{choices.countries.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
        </Select></Field>
        <p>مجموعه ویژگی · {choices.sets.find(s => s.id === eav.setId)?.name}</p>
    </> },
    ...attributeTabs.map(t => ({ ...t, fields: t.fields.filter(f => f.key !== 'product_title') }))
      .filter(t => t.fields.length > 0),
    { key: 'gallery', label: 'گالری تصاویر', fields: [], content: galleryFields },
    { key: 'numbers', label: 'معادل‌ها و تاریخچه‌ی شماره فنی', fields: [], content: <ProductNumbers history={product?.numberHistory ?? []} current={String(product?.values.product_part_number ?? '')} pending={equivalents} onChange={setEquivalents} /> },
    { key: 'fitments', label: 'خودروهای سازگار', fields: [], content: <ProductFitments model={fitments} vehicles={choices.vehicles} /> },
  ];
  if (product) {
    tabs.push({ key: 'relations', label: 'محصولات مرتبط و پیشنهادی', fields: [], content: <ProductRelationsTab productId={product.id} /> });
  }
  if (inventory) {
    tabs.push({ key: STOCK_TAB, label: 'موجودی', fields: [], content: <>
      <InventoryFields inventory={inventory} model={stock} />
      <InventoryHistory inventory={inventory} />
    </> });
  }
  const tab = useFieldTabs(tabs, form.setError);
  const fields = eav.groups.flatMap(g => g.fields);
  const [values, setValues] = useState<Record<string,string>>(() => Object.fromEntries(fields.map(f =>
    [f.code, product ? formValue(f, product.values[f.code]) : f.defaultValue ?? ''])));
  async function save(mode: 'continue' | 'back') {
    if (uploading || createdId || saving || (product && pendingImages.length)) return;
    const formEl = formRef.current;
    if (!formEl) return;
    const data = new FormData(formEl);
    const sku = String(data.get('sku') ?? '').trim();
    const brandId = Number(data.get('brand'));
    const categoryIds = [...selectedCategories];
    if (!sku || !brandId || !categoryIds.length) {
      tab.setActive(BASIC_TAB);
      form.setError('شناسه فروش، برند و حداقل یک دسته را وارد کنید.');
      return;
    }
    if (eav.countryRequired && !data.get('country')) {
      tab.setActive(BASIC_TAB);
      form.setError('کشور تولید را وارد کنید.');
      return;
    }
    if (!tab.checkRequired(values)) return;
    const result = stock.read();
    if (result.error) {
      tab.setActive(STOCK_TAB);
      form.setError(result.error);
      return;
    }
    const body = { inventory: result.data,
      fitments: fitments.payload, equivalentNumbers: equivalents, sku, brandId, categoryIds, countryCode: data.get('country') || null, setId: eav.setId,
      values: Object.fromEntries(fields.filter(f => f.code !== 'product_part_number' || !product ||
        values[f.code] !== formValue(f, product.values[f.code])).map(f => [f.code, f.dataType === 'multiselect'
        ? (values[f.code] ? values[f.code].split('\n') : []) : values[f.code]])) };
    if (!product && pendingImages.length) {
      setSaving(true);
      form.setError('');
      try {
        const result = await adminSend<{ product: SimpleProduct }>('POST', '/catalog/products', body);
        if (!result.ok) { form.setError(result.error); return; }
        setCreatedId(result.data.product.id);
        await sendImages(result.data.product.id, pendingImages);
        if (mode === 'back') {
          router.push(LIST);
          router.refresh();
        } else {
          router.replace(`${LIST}/${result.data.product.id}`);
          router.refresh();
        }
      } finally {
        setSaving(false);
      }
      return;
    }
    setSaving(true);
    form.setError('');
    try {
      const result = await adminSend(product ? 'PUT' : 'POST', product ? `/catalog/products/${product.id}` : '/catalog/products', body);
      if (!result.ok) { form.setError(result.error); return; }
      toast.success('محصول ذخیره شد.');
      if (!product) {
        const id = (result.data as { product?: SimpleProduct })?.product?.id;
        if (id) {
          if (mode === 'back') { router.push(LIST); router.refresh(); return; }
          router.replace(`${LIST}/${id}`);
          router.refresh();
          return;
        }
      }
      if (mode === 'back') {
        router.push(LIST);
        router.refresh();
      } else {
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }
  if (createdId) return <section>
    <p>محصول ذخیره شد.</p>
    {galleryFields}
    <Button href={`${LIST}/${createdId}`}>ویرایش محصول</Button>
  </section>;
  const heading = product ? 'ویرایش محصول' : baseTitle ?? 'افزودن محصول ساده';
  const titleText = [heading, values.product_title?.trim()].filter(Boolean).join(' · ');
  return (
    <>
      {detailHeader && (
        <div className={css.stickyHead}>
          <PageHeader
            {...detailHeader}
            title={titleText}
            actions={
              <>
                <Button type="button" variant="primary" size="sm" onClick={() => void save('continue')} loading={saving} disabled={saving || uploading || (!!product && !!pendingImages.length)}>
                  ذخیره و ادامه
                </Button>
                <Button type="button" size="sm" onClick={() => void save('back')} loading={saving} disabled={saving || uploading || (!!product && !!pendingImages.length)}>
                  ذخیره و بازگشت به لیست
                </Button>
              </>
            }
          />
        </div>
      )}
      <Form ref={formRef} onSubmit={(e) => { e.preventDefault(); void save('continue'); }}>
        <FormError>{form.error}</FormError>
        <FieldTabs collapsible tabs={tabs} active={tab.active} onSelect={tab.setActive} values={values}
          onChange={(code, value) => setValues(old => ({ ...old, [code]: value }))} />
      </Form>
    </>
  );
}
