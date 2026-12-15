'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { adminSend } from '@admin/lib/client-api';
import type { ConfigSection, ConfigValues } from '@admin/lib/types';
import { Button, Card, FieldControl, FormError, Spacer, useToast } from '../ui';
import ui from '../ui/ui.module.css';
import css from './config.module.css';

/** One settings section: its groups as cards, every field in a label | control row, one Save button. */
export default function ConfigSectionForm({
  section,
  initial,
}: {
  section: ConfigSection;
  initial: ConfigValues;
}) {
  const toast = useToast();
  const [saved, setSaved] = useState<ConfigValues>(initial);
  const [values, setValues] = useState<ConfigValues>(initial);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const changed = section.groups.flatMap(group => group.fields
    .map(field => `${section.key}/${group.key}/${field.key}`)
    .filter(path => values[path] !== saved[path]));
  const dirty = changed.length > 0;

  // warn before leaving the page with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const [preview, setPreview] = useState<{ file: File; url: string; path: string }>();
  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview.url);
  }, [preview]);

  function cancel() {
    setPreview(undefined);
    setValues(saved);
  }

  function set(path: string, value: string) {
    setValues((v) => ({ ...v, [path]: value }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    const payload = Object.fromEntries(changed.map(path => [path, values[path]]));
    let body: FormData | { values: ConfigValues } = { values: payload };
    let endpoint = `/config/${section.key}`;
    if (preview && payload[preview.path] === preview.url) {
      delete payload[preview.path];
      body = new FormData();
      body.append('values', JSON.stringify(payload));
      body.append('file', preview.file);
      endpoint += `?imagePath=${encodeURIComponent(preview.path)}`;
    }
    const res = await adminSend<{ values: ConfigValues }>('PUT', endpoint, body);
    setSaving(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setPreview(undefined);
    setSaved(res.data.values);
    setValues(res.data.values);
    toast.success('تنظیمات ذخیره شد.');
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <FormError>{error}</FormError>

      {section.groups.map((g) => (
        <Card key={g.key} title={g.label} description={g.description} flush>
          <div className={css.fields}>
            {g.fields.map((f) => {
              const path = `${section.key}/${g.key}/${f.key}`;
              return (
                <div key={path} className={css.row}>
                  <label className={css.rowLabel} htmlFor={path}>
                    {f.label}
                  </label>
                  <div>
                    <FieldControl
                      id={path}
                      field={f}
                      value={values[path] ?? ''}
                      onChange={(v) => {
                        if (!v && path === preview?.path) setPreview(undefined);
                        set(path, v);
                      }}
                      uploadImage={async file => {
                        if (file.size > 2 * 1024 * 1024) return { ok: false, status: 413, error: 'حجم تصویر باید حداکثر ۲ مگابایت باشد' };
                        const url = URL.createObjectURL(file);
                        setPreview({ file, url, path });
                        return { ok: true, data: { url } };
                      }}
                    />
                    {f.comment && <div className={ui.hint}>{f.comment}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      ))}

      <div className={css.saveBar}>
        <Button type="submit" variant="primary" loading={saving} disabled={!dirty}>
          {saving ? 'در حال ذخیره…' : 'ذخیره‌ی تنظیمات'}
        </Button>
        {dirty && <span className={css.dirty}>تغییرات ذخیره نشده دارید.</span>}
        {dirty && (
          <>
            <Spacer />
            <Button onClick={cancel} disabled={saving}>
              لغو تغییرات
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
