'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { adminSend, adminUpload } from '@admin/lib/client-api';
import { categoryTree, type Category, type EavForm } from '@admin/lib/types';
import {
  Button,
  Field,
  FieldControl,
  FieldTabs,
  Form,
  FormActions,
  FormError,
  Input,
  PageHeader,
  Select,
  useConfirm,
  useAlert,
  useFieldTabs,
  useToast,
  type Crumb,
  type FieldTab,
  type UploadImage,
} from '../ui';
import { tabsOf, formValue } from './eav-form';
import css from './catalog.module.css';

const LIST = '/admin/catalog/categories';
const uploadImage: UploadImage = (file) => adminUpload('/catalog/categories/upload', file);
const SEO_KEYS = ['seo_name', 'meta_title', 'meta_keywords', 'meta_description'];

const fa = (n: number) => n.toLocaleString('fa-IR');
const plain = (html: string) => html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').trim();
const wordCount = (value: string) => {
  const text = plain(value);
  return text ? text.split(/\s+/).filter(Boolean).length : 0;
};
const charCount = (value: string) => plain(value).length;

/** The category list in display order (parents first, siblings by position), for «ذخیره و دسته‌ی بعدی». */
function displayOrder(categories: Category[]): number[] {
  const tree = categoryTree(categories);
  return tree.map(t => t.category.id);
}

/**
 * «افزودن / ویرایش دسته»: parent and order in the tree, then the category attribute set as tabs («عمومی»، «محتوا»،
 * «سئو»). The sticky header holds save/cancel next to «بازگشت»; edits are auto-saved in edit mode, a draft is saved
 * inactive, and leaving with unsaved changes asks first.
 */
export default function CategoryForm({
  categories,
  form: eav,
  category,
  defaultParentId,
  detailHeader,
  title: baseTitle,
}: {
  /** the whole tree (parent dropdown and «next category») */
  categories: Category[];
  /** the category attribute set as a form (tabs → fields) */
  form: EavForm;
  /** edit mode when given */
  category?: Category;
  /** new category: preselected parent («+ زیرشاخه») */
  defaultParentId?: number;
  /** breadcrumb + back button of the page */
  detailHeader: { crumbs: Crumb[]; backHref: string };
  /** page heading before the typed name, e.g. «ویرایش دسته:» */
  title: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  const confirm = useConfirm();
  const alert = useAlert();
  const editing = Boolean(category);
  const [savedId, setSavedId] = useState<number | undefined>(category?.id);
  const fields = eav.groups.flatMap((g) => g.fields);
  const allTabs = tabsOf(eav);
  // the category name stays above the tabs, so it is visible on «عمومی»، «محتوا» and «سئو»
  const nameField = allTabs.flatMap((t) => t.fields).find((f) => f.key === 'name');
  const tabs = nameField
    ? allTabs.map((t) => ({ ...t, fields: t.fields.filter((f) => f.key !== 'name') }))
    : allTabs;
  const tab = useFieldTabs(tabs, setFormError);
  const [parentId, setParentId] = useState(String(category?.parentId ?? defaultParentId ?? ''));
  const [position, setPosition] = useState(category ? String(category.position) : '');
  // edit: the stored values; new: each field's default value
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.code, category ? formValue(f, category.values[f.code]) : (f.defaultValue ?? '')])),
  );
  const [busy, setBusy] = useState<'' | 'save' | 'auto' | 'draft' | 'next' | 'back' | 'delete'>('');
  const [error, setError] = useState('');
  const [savedAt, setSavedAt] = useState<Date | null>(category?.updatedAt ? new Date(category.updatedAt) : null);
  const [dirty, setDirty] = useState(false);
  const [baselineTick, setBaselineTick] = useState(0);
  const baseline = useRef(JSON.stringify({ parentId: String(category?.parentId ?? defaultParentId ?? ''), position: category ? String(category.position) : '', values: Object.fromEntries(fields.map((f) => [f.code, category ? formValue(f, category.values[f.code]) : (f.defaultValue ?? '')])) }));
  const saveRef = useRef<(mode: 'auto') => Promise<void>>(async () => {});

  function setFormError(message: string) {
    setError(message);
  }

  // possible parents: the tree, minus this category and its own sub-tree (a category can't sit under itself)
  const tree = categoryTree(categories);
  const self = tree.findIndex((t) => t.category.id === category?.id);
  const subtreeEnd = self < 0 ? -1 : tree.findIndex((t, i) => i > self && t.depth <= tree[self].depth);
  const parents = self < 0 ? tree : tree.filter((_, i) => i < self || (subtreeEnd >= 0 && i >= subtreeEnd));
  const hasChildren = Boolean(category && categories.some((c) => c.parentId === category.id));
  const name = (c: Category) => String(c.values.name ?? '');
  // the name typed in «عمومی», shown live in the page heading
  const liveName = (values.name ?? '').trim();
  const title = liveName ? (baseTitle.endsWith(':') ? `${baseTitle} ${liveName}` : `${baseTitle}: ${liveName}`) : baseTitle;

  const bodyOf = (mode: 'normal' | 'draft') => ({
    parentId: parentId ? Number(parentId) : null,
    ...(position.trim() && { position: Number(position) }),
    values: mode === 'draft' ? { ...values, is_active: '0' } : values,
  });

  function snapshot() {
    return JSON.stringify({ parentId, position, values });
  }

  // dirty tracking: current form differs from the last saved state
  useEffect(() => {
    setDirty(snapshot() !== baseline.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values, parentId, position, baselineTick]);

  // warn before leaving (reload/close, and links inside the panel) while there are unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as HTMLElement | null)?.closest('a');
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || anchor.origin !== window.location.origin) return;
      if (anchor.pathname === window.location.pathname && anchor.search === window.location.search) return;
      if (window.confirm('تغییرات ذخیره‌نشده دارید. از این صفحه خارج می‌شوید؟')) return;
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener('beforeunload', beforeUnload);
    document.addEventListener('click', click, true);
    return () => {
      window.removeEventListener('beforeunload', beforeUnload);
      document.removeEventListener('click', click, true);
    };
  }, [dirty]);

  function nextCategoryId(): number | null {
    if (!category) return null;
    const order = displayOrder(categories);
    const index = order.indexOf(category.id);
    return index >= 0 && index + 1 < order.length ? order[index + 1] : null;
  }

  function backQuery() {
    const back = searchParams.get('back');
    return back ? `?back=${encodeURIComponent(back)}` : '';
  }

  async function save(mode: 'stay' | 'next' | 'back' | 'draft' | 'auto') {
    if (busy) return;
    if (mode !== 'auto' && mode !== 'draft') {
      if (nameField?.required && !(values.name ?? '').trim()) {
        setError(`«${nameField.label}» را وارد کنید.`);
        return;
      }
      if (!tab.checkRequired(values)) return;
      if (position.trim() && !/^\d+$/.test(position.trim())) {
        setError('ترتیب نمایش باید عدد صحیح باشد.');
        return;
      }
    }
    setError('');
    const draft = mode === 'draft';
    const body = bodyOf(draft ? 'draft' : 'normal');
    setBusy(mode === 'auto' ? 'auto' : draft ? 'draft' : mode === 'next' ? 'next' : mode === 'back' ? 'back' : 'save');
    const res = savedId === undefined
      ? await adminSend<{ category: Category }>('POST', '/catalog/categories', body)
      : await adminSend<{ category: Category }>('PUT', `/catalog/categories/${savedId}`, body);
    setBusy('');
    if (!res.ok) {
      if (!editing && mode === 'auto') {
        setError(res.error);
      } else {
        toast.error(res.error);
        setError(res.error);
      }
      return;
    }
    const id = res.data.category?.id ?? savedId;
    if (draft) setValues((current) => ({ ...current, is_active: '0' }));
    baseline.current = JSON.stringify({
      parentId, position,
      values: draft ? { ...values, is_active: '0' } : values,
    });
    setBaselineTick((t) => t + 1);
    setSavedAt(res.data.category?.updatedAt ? new Date(res.data.category.updatedAt) : new Date());
    if (mode !== 'auto') toast.success(draft ? 'پیش‌نویس ذخیره شد.' : 'دسته ذخیره شد.');

    // a new category has no edit page yet: open it so auto-save and «next» keep working
    if (!savedId && id !== undefined) {
      setSavedId(id);
      if (mode === 'back') {
        router.push(detailHeader.backHref);
        router.refresh();
        return;
      }
      router.push(`${LIST}/${id}${backQuery()}`);
      router.refresh();
      return;
    }
    if (mode === 'back') {
      router.push(detailHeader.backHref);
      router.refresh();
      return;
    }
    if (mode === 'next') {
      const next = nextCategoryId();
      router.push(next === null ? detailHeader.backHref : `${LIST}/${next}${backQuery()}`);
      router.refresh();
      return;
    }
    router.refresh();
  }

  // auto-save content in edit mode a few seconds after the last change
  useEffect(() => {
    saveRef.current = async (mode) => {
      if (!savedId || !dirty || busy) return;
      await save(mode);
    };
  });
  useEffect(() => {
    if (!savedId || !dirty || busy) return;
    const timer = window.setTimeout(() => void saveRef.current('auto'), 3500);
    return () => window.clearTimeout(timer);
  }, [values, parentId, position, dirty, busy, savedId]);

  async function onDelete() {
    if (savedId === undefined) return;
    if (hasChildren) {
      await alert({ title: 'حذف امکان‌پذیر نیست', message: 'این دسته زیرشاخه دارد و حذف نمی‌شود. اول زیرشاخه‌ها را جابه‌جا یا حذف کنید.' });
      return;
    }
    const ok = await confirm({
      title: 'حذف دسته',
      message: `دسته‌ی «${String(values.name ?? '')}» حذف شود؟ این کار برگشت‌پذیر نیست.`,
      danger: true,
    });
    if (!ok) return;
    setBusy('delete');
    const res = await adminSend('DELETE', `/catalog/categories/${savedId}`);
    setBusy('');
    if (!res.ok) {
      setError(res.error);
      toast.error(res.error);
      return;
    }
    toast.success('دسته حذف شد.');
    router.push(detailHeader.backHref);
    router.refresh();
  }

  // counters under the content and SEO fields (rebuilt each render so they follow typing)
  const descriptionWords = wordCount(values.description ?? '');
  const countedTabs: FieldTab[] = tabs.map((t) => ({
    ...t,
    fields: t.fields.map((f) => {
      if (f.key === 'description') return { ...f, hint: `${fa(descriptionWords)} کلمه • ${fa(charCount(values.description ?? ''))} کاراکتر` };
      if (SEO_KEYS.includes(f.key)) return { ...f, hint: `${fa(charCount(values[f.key] ?? ''))} کاراکتر` };
      return f;
    }),
  }));

  const statusText = dirty
    ? 'تغییرات ذخیره‌نشده دارید'
    : savedAt
      ? `آخرین ذخیره: ${savedAt.toLocaleTimeString('fa-IR', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit', second: '2-digit' })}`
      : 'هنوز ذخیره نشده است';

  function cancel() {
    if (dirty && !window.confirm('تغییرات ذخیره‌نشده دارید. از این صفحه خارج می‌شوید؟')) return;
    router.push(detailHeader.backHref);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void save('stay');
  }

  return (
    <>
      <div className={css.stickyHead}>
        <PageHeader
          {...detailHeader}
          title={title}
          subtitle={<span className={dirty ? css.dirtyStatus : css.savedStatus}>{statusText}</span>}
          actions={
            <>
              <Button type="button" variant="primary" size="sm" onClick={() => save('stay')} loading={busy === 'save'} disabled={busy !== ''}>
                ذخیره
              </Button>
              <Button type="button" size="sm" onClick={() => save('next')} loading={busy === 'next'} disabled={busy !== ''}>
                ذخیره و دسته‌ی بعدی
              </Button>
              <Button type="button" size="sm" onClick={() => save('back')} loading={busy === 'back'} disabled={busy !== ''}>
                ذخیره و بازگشت به لیست
              </Button>
              <Button type="button" size="sm" onClick={() => save('draft')} loading={busy === 'draft'} disabled={busy !== ''}>
                ذخیره پیش‌نویس
              </Button>
              {editing && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={onDelete}
                  loading={busy === 'delete'}
                  disabled={busy !== ''}
                  title={hasChildren ? 'این دسته زیرشاخه دارد' : undefined}
                >
                  حذف دسته
                </Button>
              )}
            </>
          }
        />
      </div>
      <Form id="category-form" onSubmit={onSubmit}>
        <FormError>{error}</FormError>

        <div className={css.twoCols}>
          <Field label="دسته‌ی والد" htmlFor="parentId">
            <Select id="parentId" value={parentId} onChange={(e) => setParentId(e.target.value)}>
              <option value="">— دسته‌ی اصلی (بدون والد) —</option>
              {parents.map(({ category: c, depth }) => (
                <option key={c.id} value={c.id}>
                  {'— '.repeat(depth)}
                  {name(c)}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="ترتیب نمایش"
            htmlFor="position"
            hint={editing ? 'بین هم‌سطح‌ها؛ عدد کمتر اول.' : 'عدد کمتر اول؛ خالی = آخر.'}
          >
            <Input id="position" ltr type="number" min={0} value={position} onChange={(e) => setPosition(e.target.value)} />
          </Field>
        </div>

        {nameField && (
          <Field label={nameField.label} htmlFor="field-name" required={nameField.required} hint={nameField.hint}>
            <FieldControl
              id="field-name"
              field={nameField.field}
              value={values.name ?? ''}
              onChange={(v) => setValues((s) => ({ ...s, name: v }))}
            />
          </Field>
        )}

        <FieldTabs
          tabs={countedTabs}
          values={values}
          onChange={(key, v) => setValues((s) => ({ ...s, [key]: v }))}
          uploadImage={uploadImage}
          active={tab.active}
          onSelect={tab.setActive}
        />

        <FormActions>
          <span className={css.autoHint}>
            تغییرات در حالت ویرایش به‌صورت خودکار ذخیره می‌شوند. «ذخیره پیش‌نویس» دسته را غیرفعال ذخیره می‌کند.
          </span>
        </FormActions>
      </Form>
    </>
  );
}
